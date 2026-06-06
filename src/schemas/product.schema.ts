import { z } from 'zod';
import { APP_CONSTANTS } from '../config/constants';

export const createProductSchema = z.object({
  name: z.string().min(2).max(200),
  sku: z.string().min(1).max(50),
  barcode: z.string().optional(),
  qrCode: z.string().optional(),
  category: z.string().length(24, 'Invalid category ID').optional(),
  categoryName: z.string().max(100).optional(),
  price: z.number().min(0),
  mrp: z.number().min(0),
  costPrice: z.number().min(0),
  unit: z.enum(APP_CONSTANTS.UNITS as unknown as [string, ...string[]]).default('piece'),
  stock: z.number().min(0).default(0),
  minStock: z.number().min(0).default(5),
  gstRate: z.coerce.number().min(0).max(100).default(0),
  description: z.string().max(1000).optional(),
  isActive: z.boolean().optional(),
  maxDiscountPercent: z.number().min(0).max(100).default(0).optional(),
  images: z.array(z.string()).optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  sku: z.string().min(1).max(50).optional(),
  barcode: z.string().optional(),
  qrCode: z.string().optional(),
  category: z.string().length(24).optional(),
  categoryName: z.string().max(100).optional(),
  price: z.number().min(0).optional(),
  mrp: z.number().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  unit: z.enum(APP_CONSTANTS.UNITS as unknown as [string, ...string[]]).optional(),
  stock: z.number().min(0).optional(),
  minStock: z.number().min(0).optional(),
  gstRate: z.coerce.number().min(0).max(100).optional(),
  description: z.string().max(1000).optional(),
  isActive: z.boolean().optional(),
  maxDiscountPercent: z.number().min(0).max(100).optional(),
  images: z.array(z.string()).optional(),
});

export const updateStockSchema = z.object({
  quantity: z.number().min(0),
  operation: z.enum(['add', 'set', 'subtract']).optional(),
  reason: z.string().optional(),
});

export const productQuerySchema = z.object({
  page: z.string().optional().transform(v => parseInt(v || '1')),
  limit: z.string().optional().transform(v => Math.min(parseInt(v || '20'), 100)),
  search: z.string().optional(),
  category: z.string().optional(),
  isActive: z.string().optional().transform(v => v === 'false' ? false : v === 'true' ? true : undefined),
  lowStock: z.string().optional().transform(v => v === 'true'),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
