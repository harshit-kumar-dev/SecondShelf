import mongoose, { Schema, Model } from 'mongoose';

export interface EnquiryHistorySubdoc {
  status: 'Pending' | 'Accepted' | 'Rejected';
  note: string;
  actorName: string;
  timestamp: Date;
}

export interface EnquiryDocument extends mongoose.Document {
  externalId: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerName: string;
  message: string;
  offerPrice?: number;
  status: 'Pending' | 'Accepted' | 'Rejected';
  sellerResponse?: string;
  history: EnquiryHistorySubdoc[];
  createdAt: Date;
  updatedAt: Date;
}

const EnquiryHistorySchema = new Schema<EnquiryHistorySubdoc>(
  {
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      required: true,
    },
    note: { type: String, required: true },
    actorName: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const EnquirySchema = new Schema<EnquiryDocument>(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    productId: { type: String, required: true, index: true },
    productTitle: { type: String, required: true },
    productPrice: { type: Number, required: true, min: 0 },
    buyerId: { type: String, required: true, index: true },
    buyerName: { type: String, required: true },
    buyerEmail: { type: String, required: true },
    sellerId: { type: String, required: true, index: true },
    sellerName: { type: String, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    offerPrice: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    sellerResponse: { type: String, default: '', trim: true },
    history: { type: [EnquiryHistorySchema], default: [] },
  },
  { timestamps: true }
);

export const EnquiryModel: Model<EnquiryDocument> =
  mongoose.models.Enquiry || mongoose.model<EnquiryDocument>('Enquiry', EnquirySchema);
