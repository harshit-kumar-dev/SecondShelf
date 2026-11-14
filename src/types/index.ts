export type ProductCategory = 'Books' | 'Electronics' | 'Furniture' | 'Stationery' | 'Other';

export type ProductCondition = 'New' | 'Like New' | 'Good' | 'Fair';

export type ListingType = 'For Sale' | 'Free' | 'Exchange';

export type ListingStatus = 'Available' | 'Reserved' | 'Sold';

export interface User {
  id: string;
  name: string;
  email: string;
  college: string;
  phone: string;
  joinedDate: string;
  avatarUrl?: string;
  bio?: string;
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
  imageUrl: string;
  sellerId: string;
  sellerName: string;
  createdAt: string;
  isDeactivated?: boolean;
}

export interface Enquiry {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  message: string;
  offerPrice?: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
}
