import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICustomer extends Document {
  _id: Types.ObjectId;
  shopId: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  totalPurchases: number;
  outstandingBalance: number;
  creditLimit: number;
  isActive: boolean;
  notes?: string;
}

const customerSchema = new Schema<ICustomer>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      match: [/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'],
    },
    email: { type: String, lowercase: true, trim: true },
    address: String,
    gstNumber: { type: String, uppercase: true },
    totalPurchases: { type: Number, default: 0 },
    outstandingBalance: { type: Number, default: 0 }, // positive = customer owes us
    creditLimit: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    notes: String,
  },
  { timestamps: true }
);

customerSchema.index({ shopId: 1 });
customerSchema.index({ shopId: 1, phone: 1 }, { unique: true });
customerSchema.index({ shopId: 1, name: 'text' });

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
