import mongoose, { Document, Schema } from 'mongoose';
import { APP_CONSTANTS, ExpenseCategory, PaymentMethod } from '../config/constants';

export interface IExpense extends Document {
  shopId: mongoose.Types.ObjectId;
  staffId?: mongoose.Types.ObjectId; // Who recorded this expense
  amount: number;
  category: ExpenseCategory;
  description: string;
  paymentMethod: PaymentMethod;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
      index: true,
    },
    staffId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: Object.values(APP_CONSTANTS.EXPENSE_CATEGORIES),
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: Object.values(APP_CONSTANTS.PAYMENT_METHODS),
      default: APP_CONSTANTS.PAYMENT_METHODS.CASH,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster querying
expenseSchema.index({ shopId: 1, date: -1 });
expenseSchema.index({ shopId: 1, category: 1 });

export const Expense = mongoose.model<IExpense>('Expense', expenseSchema);
