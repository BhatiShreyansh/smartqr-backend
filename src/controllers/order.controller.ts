import { Response } from 'express';
import mongoose from 'mongoose';
import { Order } from '../models/Order.model';
import { Product } from '../models/Product.model';
import { Customer } from '../models/Customer.model';
import { KhataTransaction } from '../models/KhataTransaction.model';
import { Shop } from '../models/Shop.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';
import { io } from '../server';

// @route   POST /api/orders
// @desc    Create new order (billing)
// @access  Private
export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  try {
    const shopId = req.user!.shopId;
    const staffId = req.user!._id;
    const staffName = req.user!.name;

    const {
      items,
      paymentMethod,
      customerId,
      customerName,
      customerPhone,
      notes,
      discountAmount = 0,
      cashReceived,
    } = req.body;

    // Validate items and calculate totals
    let subtotal = 0;
    let taxAmount = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findOne({
        _id: item.productId,
        shopId,
        isActive: true,
      });

      if (!product) {
        res.status(404).json(ApiResponse.error(`Product not found: ${item.productId}`, 404));
        return;
      }

      if (product.stock < item.qty) {
        res.status(400).json(
          ApiResponse.error(`Insufficient stock for "${product.name}". Available: ${product.stock}`, 400)
        );
        return;
      }

      const safeGstRate = product.gstRate || 0;
      const safeItemPrice = item.price || product.price || 0;
      const safeItemDiscount = item.discount || 0;
      const safeItemCostPrice = product.costPrice || 0;
      
      const itemTotal = safeItemPrice * item.qty - safeItemDiscount;
      const gstAmount = itemTotal * (safeGstRate / 100);

      processedItems.push({
        productId: product._id,
        name: product.name,
        sku: product.sku,
        qty: item.qty,
        price: safeItemPrice,
        costPrice: safeItemCostPrice,
        discount: safeItemDiscount,
        gstRate: safeGstRate,
        gstAmount: parseFloat(gstAmount.toFixed(2)) || 0,
        total: parseFloat(itemTotal.toFixed(2)) || 0,
      });

      subtotal += itemTotal;
      taxAmount += gstAmount;

      // Deduct stock and increment totalSold
      await Product.findByIdAndUpdate(
        product._id,
        { $inc: { stock: -item.qty, totalSold: item.qty } }
      );
    }

    const total = subtotal - discountAmount + taxAmount;
    const changeReturned = cashReceived ? cashReceived - total : undefined;

    // Get invoice number
    const shop = await Shop.findByIdAndUpdate(
      shopId,
      { $inc: { invoiceCounter: 1 } },
      { new: true }
    );
    const orderNumber = `${shop?.invoicePrefix || 'INV'}-${shop?.invoiceCounter || 1001}`;

    const order = await Order.create(
      [
        {
          shopId,
          orderNumber,
          items: processedItems,
          subtotal: parseFloat(subtotal.toFixed(2)) || 0,
          discountAmount: parseFloat(discountAmount.toFixed(2)) || 0,
          taxAmount: parseFloat(taxAmount.toFixed(2)) || 0,
          total: parseFloat(total.toFixed(2)) || 0,
          paymentMethod,
          paymentStatus:
            paymentMethod === APP_CONSTANTS.PAYMENT_METHODS.CREDIT
              ? APP_CONSTANTS.PAYMENT_STATUS.PENDING
              : APP_CONSTANTS.PAYMENT_STATUS.COMPLETED,
          status: APP_CONSTANTS.ORDER_STATUS.COMPLETED,
          customerId,
          customerName,
          customerPhone,
          staffId,
          staffName,
          notes,
          cashReceived,
          changeReturned,
        }
      ]
    );

    // If credit payment, update customer khata
    if (customerId && paymentMethod === APP_CONSTANTS.PAYMENT_METHODS.CREDIT) {
      const customer = await Customer.findById(customerId);
      if (customer) {
        const newBalance = customer.outstandingBalance + total;
        await Customer.findByIdAndUpdate(
          customerId,
          {
            $inc: { outstandingBalance: total, totalPurchases: total },
          }
        );
        await KhataTransaction.create(
          [
            {
              shopId,
              customerId,
              type: APP_CONSTANTS.KHATA_TYPES.CREDIT,
              amount: total,
              description: `Order ${orderNumber}`,
              orderId: order[0]._id,
              balanceAfter: newBalance,
              createdBy: staffId,
            }
          ]
        );
      }
    }

    if (customerId && paymentMethod !== APP_CONSTANTS.PAYMENT_METHODS.CREDIT) {
      await Customer.findByIdAndUpdate(
        customerId,
        { $inc: { totalPurchases: total } }
      );
    }

    // Real-time notification to shop room
    io.to(`shop-${shopId}`).emit('newOrder', {
      order: order[0],
      message: `New order ${orderNumber} - ₹${total.toFixed(2)}`,
    });

    res.status(201).json(ApiResponse.success('Order created successfully', order[0]));
  } catch (error) {
    throw error;
  }
});

// @route   GET /api/orders
// @desc    Get orders with filters
// @access  Private
export const getOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const {
    startDate,
    endDate,
    status,
    paymentMethod,
    customerId,
    page = 1,
    limit = 20,
  } = req.query;

  const filter: Record<string, unknown> = { shopId };

  if (startDate || endDate) {
    filter.createdAt = {
      ...(startDate && { $gte: new Date(startDate as string) }),
      ...(endDate && { $lte: new Date(endDate as string) }),
    };
  }

  if (status) filter.status = status;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (customerId) filter.customerId = customerId;

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json(ApiResponse.paginate(orders, total, pageNum, limitNum, 'Orders fetched'));
});

// @route   GET /api/orders/today
// @desc    Get today's orders
// @access  Private
export const getTodayOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const orders = await Order.find({
    shopId,
    createdAt: { $gte: today, $lt: tomorrow },
    status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
  }).sort({ createdAt: -1 });

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;

  res.json(
    ApiResponse.success('Today orders', {
      orders,
      summary: {
        totalOrders,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      },
    })
  );
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
export const getOrderById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({
    _id: req.params.id,
    shopId: req.user!.shopId,
  });

  if (!order) {
    res.status(404).json(ApiResponse.error('Order not found', 404));
    return;
  }
  res.json(ApiResponse.success('Order fetched', order));
});

// @route   PATCH /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private (owner, manager)
export const cancelOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      shopId: req.user!.shopId,
    });

    if (!order) {
      res.status(404).json(ApiResponse.error('Order not found', 404));
      return;
    }

    if (order.status === APP_CONSTANTS.ORDER_STATUS.CANCELLED) {
      res.status(400).json(ApiResponse.error('Order already cancelled', 400));
      return;
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.qty, totalSold: -item.qty } }
      );
    }

    order.status = APP_CONSTANTS.ORDER_STATUS.CANCELLED;
    await order.save();

    res.json(ApiResponse.success('Order cancelled', order));
  } catch (error) {
    throw error;
  }
});
