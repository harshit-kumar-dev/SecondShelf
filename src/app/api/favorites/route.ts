import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { UserModel } from '@/models/User';
import { ProductModel } from '@/models/Product';
import { serializeProduct } from '@/lib/serializers';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const userId = request.nextUrl.searchParams.get('userId')?.trim() || 'usr_me_101';
    const user = await UserModel.findOne({ userId }).lean();
    if (!user) {
      return NextResponse.json({ favorites: [], products: [], removedIds: [] });
    }

    const favoriteIds = Array.isArray(user.favorites) ? user.favorites : [];
    const productDocs = await ProductModel.find({
      externalId: { $in: favoriteIds },
    }).lean();

    const products = productDocs.map((d) => serializeProduct(d));
    const foundSet = new Set(products.map((p) => p.id));
    const missingIds = favoriteIds.filter((id) => !foundSet.has(id));

    return NextResponse.json({
      favorites: favoriteIds,
      products,
      missingIds,
    });
  } catch (error) {
    console.error('GET /api/favorites failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch favorites' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const userId = String(body.userId ?? 'usr_me_101').trim();
    const user = await UserModel.findOne({ userId });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (body.action === 'removeUnavailable') {
      const productDocs = await ProductModel.find({
        externalId: { $in: user.favorites },
      }).lean();
      const availableSet = new Set(
        productDocs
          .filter((p) => !p.isDeactivated && p.status === 'Available')
          .map((p) => String(p.externalId))
      );
      user.favorites = user.favorites.filter((id) => availableSet.has(id));
      await user.save();
      return NextResponse.json({ favorites: user.favorites });
    }

    const productId = String(body.productId ?? '').trim();
    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    const exists = user.favorites.includes(productId);
    if (exists) {
      user.favorites = user.favorites.filter((id) => id !== productId);
    } else {
      user.favorites.push(productId);
    }

    await user.save();

    return NextResponse.json({
      favorites: user.favorites,
      isFavorite: !exists,
    });
  } catch (error) {
    console.error('POST /api/favorites failed:', error);
    return NextResponse.json(
      { error: 'Failed to update favorites' },
      { status: 500 }
    );
  }
}
