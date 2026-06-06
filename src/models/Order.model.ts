import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  PaymentMethod,
  PaymentStatus,
  OrderStatus,
  APP_CONSTANTS,
} from '../config/constants';

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  sku?: string;
  qty: number;
  price: number;
  costPrice: number;
  discount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  shopId: Types.ObjectId;
  orderNumber: string;
  items: IOrderItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  customerId?: Types.ObjectId;
  customerName?: string;
  customerPhone?: string;
  staffId: Types.ObjectId;
  staffName?: string;
  notes?: string;
  cashReceived?: number;
  changeReturned?: number;
  upiRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    sku: String,
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    orderNumber: { type: String, required: true },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: Object.values(APP_CONSTANTS.PAYMENT_METHODS),
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(APP_CONSTANTS.PAYMENT_STATUS),
      default: APP_CONSTANTS.PAYMENT_STATUS.COMPLETED,
    },
    status: {
      type: String,
      enum: Object.values(APP_CONSTANTS.ORDER_STATUS),
      default: APP_CONSTANTS.ORDER_STATUS.COMPLETED,
    },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customerName: String,
    customerPhone: String,
    staffId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    staffName: String,
    notes: String,
    cashReceived: Number,
    changeReturned: Number,
    upiRef: String,
  },
  { timestamps: true }
);

// Indexes for fast queries
orderSchema.index({ shopId: 1, createdAt: -1 });
orderSchema.index({ shopId: 1, customerId: 1 });
orderSchema.index({ shopId: 1, orderNumber: 1 }, { unique: true });
orderSchema.index({ shopId: 1, paymentMethod: 1 });
orderSchema.index({ shopId: 1, status: 1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
