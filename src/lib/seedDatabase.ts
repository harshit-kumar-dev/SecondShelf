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

export async function ensureDatabaseSeeded(forceReset = false): Promise<{
  seeded: boolean;
  usersCount: number;
  productsCount: number;
}> {
  await connectToDatabase();

  if (!forceReset) {
    const existingProducts = await ProductModel.countDocuments();
    const existingUsers = await UserModel.countDocuments();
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

  await UserModel.insertMany(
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
    }))
  );

  await ProductModel.insertMany(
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
    }))
  );

  await EnquiryModel.insertMany(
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
    }))
  );

  await NotificationModel.insertMany(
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
    }))
  );

  return {
    seeded: true,
    usersCount: SAMPLE_USERS.length,
    productsCount: INITIAL_PRODUCTS.length,
  };
}
