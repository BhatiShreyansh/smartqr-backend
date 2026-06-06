import mongoose, { Schema, Document, Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { APP_CONSTANTS } from '../config/constants';

export interface IProduct extends Document {
  _id: Types.ObjectId;
  shopId: Types.ObjectId;
  name: string;
  sku: string;
  barcode?: string;
  qrCode: string;
  category?: Types.ObjectId;
  categoryName?: string;
  description?: string;
  price: number;
  mrp?: number;
  costPrice?: number;
  unit: string;
  stock: number;
  minStock: number;
  images: string[];
  isActive: boolean;
  gstRate: number;
  hsnCode?: string;
  isLowStock: boolean;
  totalSold: number;
  maxDiscountPercent: number;
}

const productSchema = new Schema<IProduct>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
    },
    barcode: {
      type: String,
      trim: true,
    },
    qrCode: {
      type: String,
      unique: true,
      default: () => `SQRP-${uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase()}`,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
    },
    categoryName: String,
    description: String,
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    mrp: {
      type: Number,
      min: [0, 'MRP cannot be negative'],
    },
    costPrice: {
      type: Number,
      min: [0, 'Cost price cannot be negative'],
    },
    unit: {
      type: String,
      enum: APP_CONSTANTS.UNITS,
      default: 'piece',
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    minStock: {
      type: Number,
      default: 5,
      min: [0, 'Min stock cannot be negative'],
    },
    images: [String],
    isActive: {
      type: Boolean,
      default: true,
    },
    gstRate: {
      type: Number,
      default: 0,
      min: [0, 'GST cannot be negative'],
      max: [100, 'GST cannot exceed 100%'],
    },
    hsnCode: String,
    totalSold: {
      type: Number,
      default: 0,
    },
    maxDiscountPercent: {
      type: Number,
      default: 0,
      min: [0, 'Discount percentage cannot be negative'],
      max: [100, 'Discount percentage cannot exceed 100'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field
productSchema.virtual('isLowStock').get(function () {
  return this.stock <= this.minStock;
});

// Indexes
productSchema.index({ shopId: 1 });
productSchema.index({ shopId: 1, name: 'text', sku: 'text' });
productSchema.index({ qrCode: 1 }, { unique: true });
productSchema.index({ shopId: 1, barcode: 1 });
productSchema.index({ shopId: 1, category: 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
