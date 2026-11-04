import mongoose, { Schema, Model } from 'mongoose';
import type {
  ProductCategory,
  ProductCondition,
  ListingType,
  ListingStatus,
} from '@/types';

export interface ProductHistorySubdoc {
  action: string;
  details: string;
  timestamp: Date;
}

export interface ProductDocument extends mongoose.Document {
  externalId: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  listingType: ListingType;
  status: ListingStatus;
  images: string[];
  sellerId: string;
  sellerName: string;
  isDeactivated: boolean;
  history: ProductHistorySubdoc[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductHistorySchema = new Schema<ProductHistorySubdoc>(
  {
    action: { type: String, required: true },
    details: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProductSchema = new Schema<ProductDocument>(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ['Books', 'Electronics', 'Furniture', 'Stationery', 'Other'],
      required: true,
      index: true,
    },
    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair'],
      required: true,
    },
    listingType: {
      type: String,
      enum: ['For Sale', 'Free', 'Exchange'],
      required: true,
      default: 'For Sale',
    },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Sold'],
      default: 'Available',
      index: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (val: string[]) => Array.isArray(val) && val.length > 0,
        message: 'At least one image URL is required.',
      },
    },
    sellerId: { type: String, required: true, index: true },
    sellerName: { type: String, required: true, trim: true },
    isDeactivated: { type: Boolean, default: false, index: true },
    history: { type: [ProductHistorySchema], default: [] },
  },
  { timestamps: true }
);

ProductSchema.index({ title: 'text', description: 'text', category: 'text' });

export const ProductModel: Model<ProductDocument> =
  mongoose.models.Product || mongoose.model<ProductDocument>('Product', ProductSchema);
