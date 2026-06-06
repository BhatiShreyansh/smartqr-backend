import { z } from 'zod';
import { APP_CONSTANTS } from '../config/constants';

const orderItemSchema = z.object({
  productId: z.string().length(24, 'Invalid product ID'),
  qty: z.number().min(1, 'Quantity must be at least 1'),
  price: z.number().min(0),
  discount: z.number().min(0).default(0),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item'),
  paymentMethod: z.enum(
    Object.values(APP_CONSTANTS.PAYMENT_METHODS) as [string, ...string[]]
  ),
  paymentStatus: z.enum(
    Object.values(APP_CONSTANTS.PAYMENT_STATUS) as [string, ...string[]]
  ).optional().default(APP_CONSTANTS.PAYMENT_STATUS.COMPLETED),
  customerId: z.string().length(24).optional(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  discount: z.number().min(0).default(0),
  discountAmount: z.number().min(0).optional().default(0),
  notes: z.string().max(500).optional(),
  cashReceived: z.number().min(0).optional(),
});

export const orderQuerySchema = z.object({
  page: z.string().optional().transform(v => parseInt(v || '1')),
  limit: z.string().optional().transform(v => Math.min(parseInt(v || '20'), 100)),
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
  paymentMethod: z.string().optional(),
  customerId: z.string().optional(),
  staffId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const returnOrderSchema = z.object({
  returnReason: z.string().min(1, 'Return reason is required').max(500),
  restockItems: z.boolean().default(true),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
