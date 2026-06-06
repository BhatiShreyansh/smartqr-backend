import mongoose, { Schema, Document, Types } from 'mongoose';
import { KhataType, APP_CONSTANTS } from '../config/constants';

export interface IKhataTransaction extends Document {
  _id: Types.ObjectId;
  shopId: Types.ObjectId;
  customerId: Types.ObjectId;
  type: KhataType;
  amount: number;
  description: string;
  orderId?: Types.ObjectId;
  balanceAfter: number;
  createdBy: Types.ObjectId;
}

const khataTransactionSchema = new Schema<IKhataTransaction>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    type: {
      type: String,
      enum: Object.values(APP_CONSTANTS.KHATA_TYPES),
      required: true,
    },
    amount: { type: Number, required: true, min: [0.01, 'Amount must be positive'] },
    description: { type: String, required: true, trim: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    balanceAfter: { type: Number, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

khataTransactionSchema.index({ shopId: 1, customerId: 1, createdAt: -1 });
khataTransactionSchema.index({ shopId: 1, createdAt: -1 });

export const KhataTransaction = mongoose.model<IKhataTransaction>(
  'KhataTransaction',
  khataTransactionSchema
);
