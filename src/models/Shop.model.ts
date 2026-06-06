import mongoose, { Schema, Document, Types } from 'mongoose';
import { SubscriptionPlan, APP_CONSTANTS } from '../config/constants';

export interface IShop extends Document {
  _id: Types.ObjectId;
  name: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstNumber?: string;
  phone: string;
  email?: string;
  logo?: string;
  ownerId: Types.ObjectId;
  currency: string;
  taxRate: number;
  invoicePrefix: string;
  invoiceCounter: number;
  plan: SubscriptionPlan;
  planExpiry?: Date;
  isActive: boolean;
  businessType?: string;
  upiId?: string;
}

const shopSchema = new Schema<IShop>(
  {
    name: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
      maxlength: [200, 'Shop name cannot exceed 200 characters'],
    },
    address: {
      type: String,
      required: [true, 'Shop address is required'],
      trim: true,
    },
    city: String,
    state: String,
    pincode: {
      type: String,
      match: [/^\d{6}$/, 'Please enter valid 6-digit pincode'],
    },
    gstNumber: {
      type: String,
      uppercase: true,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Please enter a valid GST number',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Shop phone is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    logo: String,
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    taxRate: {
      type: Number,
      default: 18,
      min: 0,
      max: 100,
    },
    invoicePrefix: {
      type: String,
      default: APP_CONSTANTS.DEFAULT_INVOICE_PREFIX,
      maxlength: 10,
    },
    invoiceCounter: {
      type: Number,
      default: 1000,
    },
    plan: {
      type: String,
      enum: Object.values(APP_CONSTANTS.PLANS),
      default: APP_CONSTANTS.PLANS.FREE,
    },
    planExpiry: Date,
    isActive: {
      type: Boolean,
      default: true,
    },
    businessType: {
      type: String,
      enum: ['retail', 'grocery', 'medical', 'electronics', 'clothing', 'restaurant', 'other'],
      default: 'retail',
    },
    upiId: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

shopSchema.index({ ownerId: 1 });

export const Shop = mongoose.model<IShop>('Shop', shopSchema);
