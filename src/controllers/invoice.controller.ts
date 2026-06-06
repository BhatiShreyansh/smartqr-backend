import { Response } from 'express';
import { Order } from '../models/Order.model';
import { Shop } from '../models/Shop.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { AuthRequest } from '../middlewares/auth.middleware';

import { APP_CONSTANTS } from '../config/constants';

// GET /api/orders/:id/invoice
export const generateInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  const [order, shop] = await Promise.all([
    Order.findOne({ _id: req.params.id, shopId })
      .populate('customerId', 'name phone email address gstNumber')
      .populate('staffId', 'name role'),
    Shop.findById(shopId),
  ]);

  if (!order) {
    throw new Error('An error occurred');
  }

  if (!shop) {
    throw new Error('An error occurred');
  }

  if (order.status === APP_CONSTANTS.ORDER_STATUS.CANCELLED) {
    throw new Error('An error occurred');
  }

  // Build structured invoice data
  const invoice = {
    invoiceNumber: order.orderNumber,
    invoiceDate: order.createdAt,
    shop: {
      name: shop.name,
      address: shop.address,
      phone: shop.phone,
      email: shop.email,
      gstNumber: shop.gstNumber,
      logo: shop.logo,
      currency: shop.currency,
    },
    customer: order.customerId || null,
    staff: order.staffId,
    items: order.items.map((item: any) => ({
      name: item.name,
      sku: item.sku,
      qty: item.qty,
      unit: 'pcs',
      price: item.price,
      mrp: item.mrp,
      discount: item.discount,
      gstRate: item.gstRate,
      gstAmount: item.gstAmount,
      total: item.total,
    })),
    financials: {
      subtotal: order.subtotal,
      discount: order.discountAmount,
      tax: order.taxAmount,
      total: order.total,
    },
    payment: {
      method: order.paymentMethod,
      status: order.paymentStatus,
    },
    notes: order.notes,
    status: order.status,
  };

  res.status(200).json(ApiResponse.success('Invoice generated successfully', invoice));
});

// GET /api/invoices/history
export const getInvoiceHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { page = '1', limit = '20', startDate, endDate } = req.query as Record<string, string | undefined>;

  const pageNum = parseInt(page) || 1;
  const limitNum = Math.min(parseInt(limit) || 20, 100);
  const skip = (pageNum - 1) * limitNum;

  const query: Record<string, unknown> = {
    shopId,
    status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
  };

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) (query.createdAt as Record<string, unknown>).$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      (query.createdAt as Record<string, unknown>).$lte = end;
    }
  }

  const [orders, total] = await Promise.all([
    Order.find(query)
      .select('orderNumber total paymentMethod paymentStatus status customerId createdAt')
      .populate('customerId', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(query),
  ]);

  res.status(200).json(ApiResponse.success('Success'));
});
