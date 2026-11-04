import mongoose, { Schema, Model } from 'mongoose';
import type { ContactPreferences } from '@/types';

export interface UserDocument extends mongoose.Document {
  userId: string;
  name: string;
  email: string;
  college: string;
  department?: string;
  phone: string;
  joinedDate: string;
  avatarUrl?: string;
  bio?: string;
  contactPreferences: ContactPreferences;
  favorites: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ContactPreferencesSchema = new Schema<ContactPreferences>(
  {
    preferredMethod: {
      type: String,
      enum: ['In-App Enquiry', 'Campus Email', 'Phone / WhatsApp', 'Email & Phone'],
      default: 'In-App Enquiry',
    },
    meetupSpot: { type: String, default: 'Campus Library Lobby' },
    availableHours: { type: String, default: 'Weekdays 10:00 AM - 6:00 PM' },
    showEmail: { type: Boolean, default: true },
    showPhone: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema<UserDocument>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true },
    department: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    joinedDate: { type: String, default: 'Sept 2024' },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: '', trim: true },
    contactPreferences: {
      type: ContactPreferencesSchema,
      default: () => ({
        preferredMethod: 'In-App Enquiry',
        meetupSpot: 'Campus Library Lobby',
        availableHours: 'Weekdays 10:00 AM - 6:00 PM',
        showEmail: true,
        showPhone: false,
      }),
    },
    favorites: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const UserModel: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>('User', UserSchema);
