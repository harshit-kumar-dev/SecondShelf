import type {
  AppNotification,
  Enquiry,
  Product,
  User,
} from '@/types';

export const FALLBACK_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

export function serializeUser(doc: unknown): User {
  const obj = (doc ?? {}) as Record<string, unknown>;
  const prefs = (obj.contactPreferences ?? {}) as Partial<User['contactPreferences']>;
  return {
    id: String(obj.userId ?? obj.id ?? ''),
    name: String(obj.name ?? ''),
    email: String(obj.email ?? ''),
    college: String(obj.college ?? ''),
    department: obj.department ? String(obj.department) : undefined,
    phone: String(obj.phone ?? ''),
    joinedDate: String(obj.joinedDate ?? 'Sept 2024'),
    avatarUrl: obj.avatarUrl ? String(obj.avatarUrl) : undefined,
    bio: obj.bio ? String(obj.bio) : undefined,
    contactPreferences: {
      preferredMethod: prefs.preferredMethod ?? 'In-App Enquiry',
      meetupSpot: prefs.meetupSpot ?? 'Campus Library Lobby',
      availableHours: prefs.availableHours ?? 'Weekdays 10:00 AM - 6:00 PM',
      showEmail: prefs.showEmail ?? true,
      showPhone: prefs.showPhone ?? false,
    },
    favorites: Array.isArray(obj.favorites) ? obj.favorites.map(String) : [],
  };
}

export function serializeProduct(doc: unknown): Product {
  const obj = (doc ?? {}) as Record<string, unknown>;
  const rawImages = Array.isArray(obj.images)
    ? obj.images.map(String).filter(Boolean)
    : [];
  const images = rawImages.length > 0 ? rawImages : [FALLBACK_PRODUCT_IMAGE];
  const history = Array.isArray(obj.history)
    ? obj.history.map((entry) => {
        const item = (entry ?? {}) as Record<string, unknown>;
        return {
          action: String(item.action ?? ''),
          details: String(item.details ?? ''),
          timestamp:
            item.timestamp instanceof Date
              ? item.timestamp.toISOString()
              : String(item.timestamp ?? new Date().toISOString()),
        };
      })
    : [];

  return {
    id: String(obj.externalId ?? obj.id ?? obj._id ?? ''),
    title: String(obj.title ?? ''),
    description: String(obj.description ?? ''),
    price: Number(obj.price ?? 0),
    category: (obj.category as Product['category']) ?? 'Other',
    condition: (obj.condition as Product['condition']) ?? 'Good',
    listingType: (obj.listingType as Product['listingType']) ?? 'For Sale',
    status: (obj.status as Product['status']) ?? 'Available',
    images,
    imageUrl: images[0],
    sellerId: String(obj.sellerId ?? ''),
    sellerName: String(obj.sellerName ?? ''),
    isDeactivated: Boolean(obj.isDeactivated),
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt ?? new Date().toISOString()),
    updatedAt:
      obj.updatedAt instanceof Date
        ? obj.updatedAt.toISOString()
        : obj.updatedAt
        ? String(obj.updatedAt)
        : undefined,
    history,
  };
}

export function serializeEnquiry(
  doc: unknown,
  productMeta?: { status?: Product['status']; isDeactivated?: boolean; deleted?: boolean }
): Enquiry {
  const obj = (doc ?? {}) as Record<string, unknown>;
  const history = Array.isArray(obj.history)
    ? obj.history.map((entry) => {
        const item = (entry ?? {}) as Record<string, unknown>;
        return {
          status: (item.status as Enquiry['status']) ?? 'Pending',
          note: String(item.note ?? ''),
          actorName: String(item.actorName ?? ''),
          timestamp:
            item.timestamp instanceof Date
              ? item.timestamp.toISOString()
              : String(item.timestamp ?? new Date().toISOString()),
        };
      })
    : [];

  return {
    id: String(obj.externalId ?? obj.id ?? obj._id ?? ''),
    productId: String(obj.productId ?? ''),
    productTitle: String(obj.productTitle ?? ''),
    productPrice: Number(obj.productPrice ?? 0),
    productStatus: productMeta?.status,
    productIsDeactivated: productMeta?.isDeactivated,
    productDeleted: productMeta?.deleted,
    buyerId: String(obj.buyerId ?? ''),
    buyerName: String(obj.buyerName ?? ''),
    buyerEmail: String(obj.buyerEmail ?? ''),
    sellerId: String(obj.sellerId ?? ''),
    sellerName: obj.sellerName ? String(obj.sellerName) : undefined,
    message: String(obj.message ?? ''),
    offerPrice:
      obj.offerPrice !== undefined && obj.offerPrice !== null
        ? Number(obj.offerPrice)
        : undefined,
    status: (obj.status as Enquiry['status']) ?? 'Pending',
    sellerResponse: obj.sellerResponse ? String(obj.sellerResponse) : undefined,
    history,
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt ?? new Date().toISOString()),
    updatedAt:
      obj.updatedAt instanceof Date
        ? obj.updatedAt.toISOString()
        : obj.updatedAt
        ? String(obj.updatedAt)
        : undefined,
  };
}

export function serializeNotification(doc: unknown): AppNotification {
  const obj = (doc ?? {}) as Record<string, unknown>;
  return {
    id: String(obj.externalId ?? obj.id ?? obj._id ?? ''),
    userId: String(obj.userId ?? ''),
    type: (obj.type as AppNotification['type']) ?? 'ENQUIRY_RECEIVED',
    title: String(obj.title ?? ''),
    message: String(obj.message ?? ''),
    enquiryId: obj.enquiryId ? String(obj.enquiryId) : undefined,
    productId: obj.productId ? String(obj.productId) : undefined,
    isRead: Boolean(obj.isRead),
    createdAt:
      obj.createdAt instanceof Date
        ? obj.createdAt.toISOString()
        : String(obj.createdAt ?? new Date().toISOString()),
  };
}
