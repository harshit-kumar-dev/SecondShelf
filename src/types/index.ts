export type ProductCategory = 'Books' | 'Electronics' | 'Furniture' | 'Stationery' | 'Other';

export type ProductCondition = 'New' | 'Like New' | 'Good' | 'Fair';

export type ListingType = 'For Sale' | 'Free' | 'Exchange';

export type ListingStatus = 'Available' | 'Reserved' | 'Sold';

export type PreferredContactMethod =
  | 'In-App Enquiry'
  | 'Campus Email'
  | 'Phone / WhatsApp'
  | 'Email & Phone';

export interface ContactPreferences {
  preferredMethod: PreferredContactMethod;
  meetupSpot: string;
  availableHours: string;
  showEmail: boolean;
  showPhone: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  college: string;
  department?: string;
  phone: string;
  joinedDate: string;
  avatarUrl?: string;
  bio?: string;
  contactPreferences: ContactPreferences;
  favorites?: string[];
}

export interface ListingHistoryEntry {
  action: string;
  details: string;
  timestamp: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  listingType: ListingType;
  status: ListingStatus;
  images: string[];
  imageUrl: string; // Primary image derived from images[0]
  sellerId: string;
  sellerName: string;
  createdAt: string;
  updatedAt?: string;
  isDeactivated?: boolean;
  history?: ListingHistoryEntry[];
}

export interface EnquiryHistoryEntry {
  status: 'Pending' | 'Accepted' | 'Rejected';
  note: string;
  actorName: string;
  timestamp: string;
}

export interface Enquiry {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  productStatus?: ListingStatus;
  productIsDeactivated?: boolean;
  productDeleted?: boolean;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerName?: string;
  message: string;
  offerPrice?: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  sellerResponse?: string;
  history?: EnquiryHistoryEntry[];
  createdAt: string;
  updatedAt?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'ENQUIRY_RECEIVED' | 'ENQUIRY_ACCEPTED' | 'ENQUIRY_REJECTED' | 'LISTING_STATUS';
  title: string;
  message: string;
  enquiryId?: string;
  productId?: string;
  isRead: boolean;
  createdAt: string;
}
