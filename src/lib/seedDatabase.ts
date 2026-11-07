import { connectToDatabase } from '@/lib/mongodb';
import { UserModel } from '@/models/User';
import { ProductModel } from '@/models/Product';
import { EnquiryModel } from '@/models/Enquiry';
import { NotificationModel } from '@/models/Notification';
import {
  SAMPLE_USERS,
  INITIAL_PRODUCTS,
  INITIAL_ENQUIRIES,
  INITIAL_NOTIFICATIONS,
} from '@/data/sampleData';

interface SeedResult {
  seeded: boolean;
  usersCount: number;
  productsCount: number;
}

declare global {
  var seedInFlightPromise: Promise<SeedResult> | undefined;
}

async function runSeed(forceReset: boolean): Promise<SeedResult> {
  await connectToDatabase();

  if (!forceReset) {
    const [existingProducts, existingUsers] = await Promise.all([
      ProductModel.countDocuments(),
      UserModel.countDocuments(),
    ]);
    if (existingProducts > 0 && existingUsers > 0) {
      return {
        seeded: false,
        usersCount: existingUsers,
        productsCount: existingProducts,
      };
    }
  } else {
    await Promise.all([
      UserModel.deleteMany({}),
      ProductModel.deleteMany({}),
      EnquiryModel.deleteMany({}),
      NotificationModel.deleteMany({}),
    ]);
  }

  const insertSafely = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
    } catch (err: unknown) {
      // Ignore duplicate key errors when concurrent cold-start requests seed simultaneously
      const code = (err as { code?: number })?.code;
      if (code !== 11000 || forceReset) {
        throw err;
      }
    }
  };

  await Promise.all([
    insertSafely(() =>
      UserModel.insertMany(
        SAMPLE_USERS.map((u) => ({
          userId: u.id,
          name: u.name,
          email: u.email,
          college: u.college,
          department: u.department ?? '',
          phone: u.phone,
          joinedDate: u.joinedDate,
          avatarUrl: u.avatarUrl ?? '',
          bio: u.bio ?? '',
          contactPreferences: u.contactPreferences,
          favorites: u.favorites ?? [],
        })),
        { ordered: false }
      )
    ),
    insertSafely(() =>
      ProductModel.insertMany(
        INITIAL_PRODUCTS.map((p) => ({
          externalId: p.id,
          title: p.title,
          description: p.description,
          price: p.price,
          category: p.category,
          condition: p.condition,
          listingType: p.listingType,
          status: p.status,
          images: p.images,
          sellerId: p.sellerId,
          sellerName: p.sellerName,
          isDeactivated: Boolean(p.isDeactivated),
          history: (p.history ?? []).map((h) => ({
            action: h.action,
            details: h.details,
            timestamp: new Date(h.timestamp),
          })),
          createdAt: new Date(p.createdAt),
        })),
        { ordered: false }
      )
    ),
    insertSafely(() =>
      EnquiryModel.insertMany(
        INITIAL_ENQUIRIES.map((e) => ({
          externalId: e.id,
          productId: e.productId,
          productTitle: e.productTitle,
          productPrice: e.productPrice,
          buyerId: e.buyerId,
          buyerName: e.buyerName,
          buyerEmail: e.buyerEmail,
          sellerId: e.sellerId,
          sellerName: e.sellerName ?? '',
          message: e.message,
          offerPrice: e.offerPrice,
          status: e.status,
          sellerResponse: e.sellerResponse ?? '',
          history: (e.history ?? []).map((h) => ({
            status: h.status,
            note: h.note,
            actorName: h.actorName,
            timestamp: new Date(h.timestamp),
          })),
          createdAt: new Date(e.createdAt),
        })),
        { ordered: false }
      )
    ),
    insertSafely(() =>
      NotificationModel.insertMany(
        INITIAL_NOTIFICATIONS.map((n) => ({
          externalId: n.id,
          userId: n.userId,
          type: n.type,
          title: n.title,
          message: n.message,
          enquiryId: n.enquiryId,
          productId: n.productId,
          isRead: n.isRead,
          createdAt: new Date(n.createdAt),
        })),
        { ordered: false }
      )
    ),
  ]);

  return {
    seeded: true,
    usersCount: SAMPLE_USERS.length,
    productsCount: INITIAL_PRODUCTS.length,
  };
}

export async function ensureDatabaseSeeded(forceReset = false): Promise<SeedResult> {
  if (!forceReset && globalThis.seedInFlightPromise) {
    return globalThis.seedInFlightPromise;
  }

  const promise = runSeed(forceReset).finally(() => {
    if (globalThis.seedInFlightPromise === promise) {
      globalThis.seedInFlightPromise = undefined;
    }
  });

  if (!forceReset) {
    globalThis.seedInFlightPromise = promise;
  }

  return promise;
}
