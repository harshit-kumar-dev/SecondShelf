import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { ProductModel } from '@/models/Product';
import { UserModel } from '@/models/User';
import {
  FALLBACK_PRODUCT_IMAGE,
  serializeProduct,
  serializeUser,
} from '@/lib/serializers';
import type { Product } from '@/types';

function computeSimilarityScore(target: Product, candidate: Product): number {
  let score = 0;
  if (candidate.category === target.category) score += 50;
  if (candidate.status === 'Available') score += 20;
  else if (candidate.status === 'Reserved') score += 5;

  const targetWords = new Set(
    `${target.title} ${target.description}`
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
  );
  const candidateText = `${candidate.title} ${candidate.description}`.toLowerCase();
  for (const word of targetWords) {
    if (candidateText.includes(word)) score += 10;
  }

  if (target.price > 0 && candidate.price > 0) {
    const diffRatio = Math.abs(target.price - candidate.price) / Math.max(target.price, 1);
    if (diffRatio <= 0.4) score += 10;
  }

  return score;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const { id } = await context.params;
    const productDoc = await ProductModel.findOne({ externalId: id }).lean();

    if (!productDoc) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const product = serializeProduct(productDoc);

    const [sellerDoc, candidateDocs, sellerActiveCount] = await Promise.all([
      UserModel.findOne({ userId: product.sellerId }).lean(),
      ProductModel.find({
        externalId: { $ne: id },
        isDeactivated: false,
        status: { $ne: 'Sold' },
      }).lean(),
      ProductModel.countDocuments({
        sellerId: product.sellerId,
        isDeactivated: false,
        status: 'Available',
      }),
    ]);

    const similarListings = candidateDocs
      .map((d) => serializeProduct(d))
      .sort((a, b) => computeSimilarityScore(product, b) - computeSimilarityScore(product, a))
      .slice(0, 3);

    return NextResponse.json({
      product,
      seller: sellerDoc ? serializeUser(sellerDoc) : null,
      sellerActiveCount,
      similarListings,
    });
  } catch (error) {
    console.error('GET /api/listings/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to load listing details' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const updates = await request.json();

    const existing = await ProductModel.findOne({ externalId: id });
    if (!existing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const historyEntries: { action: string; details: string; timestamp: Date }[] = [];

    if (typeof updates.title === 'string' && updates.title.trim() && updates.title.trim() !== existing.title) {
      historyEntries.push({
        action: 'Edited',
        details: `Title updated to "${updates.title.trim()}"`,
        timestamp: new Date(),
      });
      existing.title = updates.title.trim();
    }

    if (typeof updates.description === 'string' && updates.description.trim() !== existing.description) {
      historyEntries.push({
        action: 'Edited',
        details: 'Updated item description',
        timestamp: new Date(),
      });
      existing.description = updates.description.trim();
    }

    if (updates.listingType && updates.listingType !== existing.listingType) {
      historyEntries.push({
        action: 'Edited',
        details: `Listing type changed from ${existing.listingType} to ${updates.listingType}`,
        timestamp: new Date(),
      });
      existing.listingType = updates.listingType;
    }

    if (updates.price !== undefined) {
      const nextPrice =
        existing.listingType === 'Free' ? 0 : Math.max(0, Number(updates.price) || 0);
      if (nextPrice !== existing.price) {
        historyEntries.push({
          action: 'Price Updated',
          details: `Price updated from ₹${existing.price} to ₹${nextPrice}`,
          timestamp: new Date(),
        });
        existing.price = nextPrice;
      }
    }

    if (updates.category && updates.category !== existing.category) {
      historyEntries.push({
        action: 'Edited',
        details: `Category changed to ${updates.category}`,
        timestamp: new Date(),
      });
      existing.category = updates.category;
    }

    if (updates.condition && updates.condition !== existing.condition) {
      historyEntries.push({
        action: 'Edited',
        details: `Condition changed to ${updates.condition}`,
        timestamp: new Date(),
      });
      existing.condition = updates.condition;
    }

    if (Array.isArray(updates.images)) {
      const cleanImages = updates.images.map((u: unknown) => String(u).trim()).filter(Boolean);
      existing.images = cleanImages.length > 0 ? cleanImages : [FALLBACK_PRODUCT_IMAGE];
      historyEntries.push({
        action: 'Edited',
        details: `Updated listing images (${existing.images.length} photo${existing.images.length > 1 ? 's' : ''})`,
        timestamp: new Date(),
      });
    } else if (typeof updates.imageUrl === 'string' && updates.imageUrl.trim()) {
      existing.images = [updates.imageUrl.trim()];
    }

    if (updates.status && updates.status !== existing.status) {
      historyEntries.push({
        action: 'Status Updated',
        details: `Availability changed from ${existing.status} to ${updates.status}`,
        timestamp: new Date(),
      });
      existing.status = updates.status;
    }

    if (
      typeof updates.isDeactivated === 'boolean' &&
      updates.isDeactivated !== existing.isDeactivated
    ) {
      historyEntries.push({
        action: updates.isDeactivated ? 'Deactivated' : 'Reactivated',
        details: updates.isDeactivated
          ? 'Listing hidden from public marketplace'
          : 'Listing made visible on public marketplace',
        timestamp: new Date(),
      });
      existing.isDeactivated = updates.isDeactivated;
    }

    if (historyEntries.length > 0) {
      existing.history.push(...historyEntries);
    }

    await existing.save();

    return NextResponse.json({ product: serializeProduct(existing) });
  } catch (error) {
    console.error('PATCH /api/listings/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to update listing' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    const deleted = await ProductModel.findOneAndDelete({ externalId: id });
    if (!deleted) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    await UserModel.updateMany(
      { favorites: id },
      { $pull: { favorites: id } }
    );

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error('DELETE /api/listings/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete listing' },
      { status: 500 }
    );
  }
}
