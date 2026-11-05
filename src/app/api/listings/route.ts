import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { ProductModel } from '@/models/Product';
import { UserModel } from '@/models/User';
import { FALLBACK_PRODUCT_IMAGE, serializeProduct } from '@/lib/serializers';
import type { Product } from '@/types';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeRelevanceScore(product: Product, searchQuery: string): number {
  let score = 0;
  const q = searchQuery.trim().toLowerCase();

  if (product.status === 'Available') score += 20;
  else if (product.status === 'Reserved') score += 5;
  else score -= 25;

  if (!q) return score;

  const title = product.title.toLowerCase();
  const desc = product.description.toLowerCase();
  const category = product.category.toLowerCase();

  if (title === q) score += 120;
  else if (title.startsWith(q)) score += 90;
  else if (title.includes(q)) score += 60;

  if (desc.includes(q)) score += 30;
  if (category.includes(q)) score += 25;

  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  for (const token of tokens) {
    if (title.includes(token)) score += 25;
    if (desc.includes(token)) score += 10;
  }

  return score;
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const sp = request.nextUrl.searchParams;
    const search = sp.get('search')?.trim() ?? '';
    const category = sp.get('category') ?? 'All';
    const condition = sp.get('condition') ?? 'All';
    const listingType = sp.get('listingType') ?? 'All';
    const status = sp.get('status') ?? 'All';
    const priceRange = sp.get('priceRange') ?? 'All';
    const minPriceParam = sp.get('minPrice');
    const maxPriceParam = sp.get('maxPrice');
    const sellerId = sp.get('sellerId')?.trim();
    const includeDeactivated = sp.get('includeDeactivated') === 'true';
    const sort = sp.get('sort') ?? 'newest';

    const query: Record<string, unknown> = {};

    if (!includeDeactivated) {
      query.isDeactivated = false;
    }

    if (sellerId) {
      query.sellerId = sellerId;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    if (listingType && listingType !== 'All') {
      query.listingType = listingType;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ title: safeRegex }, { description: safeRegex }];
    }

    const priceQuery: Record<string, number> = {};
    if (priceRange === 'free') {
      query.$and = [
        ...(Array.isArray(query.$and) ? query.$and : []),
        { $or: [{ listingType: 'Free' }, { price: 0 }] },
      ];
    } else if (priceRange === 'under500') {
      priceQuery.$lte = 500;
    } else if (priceRange === '500to1000') {
      priceQuery.$gt = 500;
      priceQuery.$lte = 1000;
    } else if (priceRange === 'over1000') {
      priceQuery.$gt = 1000;
    }

    if (minPriceParam !== null && minPriceParam !== '' && !isNaN(Number(minPriceParam))) {
      priceQuery.$gte = Number(minPriceParam);
    }
    if (maxPriceParam !== null && maxPriceParam !== '' && !isNaN(Number(maxPriceParam))) {
      priceQuery.$lte = Number(maxPriceParam);
    }

    if (Object.keys(priceQuery).length > 0) {
      query.price = priceQuery;
    }

    const sortStage: Record<string, 1 | -1> =
      sort === 'lowest'
        ? { price: 1, createdAt: -1 }
        : sort === 'highest'
        ? { price: -1, createdAt: -1 }
        : { createdAt: -1 };

    const docs = await ProductModel.find(query).sort(sortStage).lean();
    let products = docs.map((d) => serializeProduct(d));

    if (sort === 'relevance') {
      products = [...products].sort((a, b) => {
        const diff = computeRelevanceScore(b, search) - computeRelevanceScore(a, search);
        if (diff !== 0) return diff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/listings failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    const category = body.category;
    const condition = body.condition;
    const listingType = body.listingType ?? 'For Sale';
    const sellerId = String(body.sellerId ?? 'usr_me_101').trim();

    if (title.length < 3) {
      return NextResponse.json(
        { error: 'Title must be at least 3 characters long.' },
        { status: 400 }
      );
    }
    if (!description) {
      return NextResponse.json(
        { error: 'Description is required.' },
        { status: 400 }
      );
    }

    const parsedPrice =
      listingType === 'Free' ? 0 : Math.max(0, Number(body.price) || 0);

    const rawImages: string[] = Array.isArray(body.images)
      ? body.images.map((u: unknown) => String(u).trim()).filter(Boolean)
      : body.imageUrl
      ? [String(body.imageUrl).trim()]
      : [];

    const images = rawImages.length > 0 ? rawImages : [FALLBACK_PRODUCT_IMAGE];

    const seller = await UserModel.findOne({ userId: sellerId }).lean();
    const sellerName = seller?.name || String(body.sellerName ?? 'Campus Student');

    const externalId = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const created = await ProductModel.create({
      externalId,
      title,
      description,
      price: parsedPrice,
      category,
      condition,
      listingType,
      status: body.status ?? 'Available',
      images,
      sellerId,
      sellerName,
      isDeactivated: false,
      history: [
        {
          action: 'Created',
          details:
            listingType === 'Free'
              ? 'Listing published as Free item'
              : `Listing published for ₹${parsedPrice} (${listingType})`,
          timestamp: new Date(),
        },
      ],
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/listings failed:', error);
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    );
  }
}
