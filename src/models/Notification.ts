import mongoose, { Schema, Model } from 'mongoose';

export interface NotificationDocument extends mongoose.Document {
  externalId: string;
  userId: string;
  type: 'ENQUIRY_RECEIVED' | 'ENQUIRY_ACCEPTED' | 'ENQUIRY_REJECTED' | 'LISTING_STATUS';
  title: string;
  message: string;
  enquiryId?: string;
  productId?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['ENQUIRY_RECEIVED', 'ENQUIRY_ACCEPTED', 'ENQUIRY_REJECTED', 'LISTING_STATUS'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    enquiryId: { type: String },
    productId: { type: String },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const NotificationModel: Model<NotificationDocument> =
  mongoose.models.Notification ||
  mongoose.model<NotificationDocument>('Notification', NotificationSchema);
