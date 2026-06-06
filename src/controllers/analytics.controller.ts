import { Response } from 'express';
import { Order } from '../models/Order.model';
import { Product } from '../models/Product.model';
import { Customer } from '../models/Customer.model';
import { Expense } from '../models/Expense.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';

// @route   GET /api/analytics/dashboard
export const getDashboard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { date } = req.query;
  
  const today = date ? new Date(date as string) : new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [todayOrders, weekOrders, todayExpenses, weekExpenses, totalProducts, lowStockCount, outstandingCustomers] =
    await Promise.all([
      Order.find({
        shopId,
        createdAt: { $gte: today, $lt: tomorrow },
        status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
      }),
      Order.find({
        shopId,
        createdAt: { $gte: weekAgo },
        status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
      }),
      Expense.find({
        shopId,
        date: { $gte: today, $lt: tomorrow },
      }),
      Expense.find({
        shopId,
        date: { $gte: weekAgo },
      }),
      Product.countDocuments({ shopId, isActive: true }),
      Product.countDocuments({
        shopId,
        isActive: true,
        $expr: { $lte: ['$stock', '$minStock'] },
      }),
      Customer.countDocuments({ shopId, isActive: true, outstandingBalance: { $gt: 0 } }),
    ]);

  const calculateProfit = (order: any) => {
    return order.items.reduce((sum: number, item: any) => {
      return sum + ((item.price - (item.costPrice || 0)) * item.qty - item.discount);
    }, 0);
  };

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const todayGrossProfit = todayOrders.reduce((sum, o) => sum + calculateProfit(o), 0);
  const todayExpensesTotal = todayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const todayNetProfit = todayGrossProfit - todayExpensesTotal;
  
  const weekRevenue = weekOrders.reduce((sum, o) => sum + o.total, 0);

  // Payment breakdown for today
  const paymentBreakdown: Record<string, number> = {};
  todayOrders.forEach((o) => {
    paymentBreakdown[o.paymentMethod] = (paymentBreakdown[o.paymentMethod] || 0) + o.total;
  });

  // Daily revenue for last 7 days
  const dailyRevenue = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const dayOrders = weekOrders.filter(
      (o) => o.createdAt >= day && o.createdAt < nextDay
    );
    const dayExpenses = weekExpenses.filter(
      (e) => e.date >= day && e.date < nextDay
    );
    
    const dayRevenue = dayOrders.reduce((s, o) => s + o.total, 0);
    const dayGrossProfit = dayOrders.reduce((s, o) => s + calculateProfit(o), 0);
    const dayExpensesTotal = dayExpenses.reduce((s, e) => s + e.amount, 0);
    
    dailyRevenue.push({
      date: day.toISOString().split('T')[0],
      revenue: parseFloat(dayRevenue.toFixed(2)),
      profit: parseFloat((dayGrossProfit - dayExpensesTotal).toFixed(2)),
      expenses: parseFloat(dayExpensesTotal.toFixed(2)),
      orders: dayOrders.length,
    });
  }

  res.json(
    ApiResponse.success('Dashboard data', {
      today: {
        revenue: parseFloat(todayRevenue.toFixed(2)),
        profit: parseFloat(todayNetProfit.toFixed(2)),
        expenses: parseFloat(todayExpensesTotal.toFixed(2)),
        orders: todayOrders.length,
        avgOrderValue:
          todayOrders.length > 0
            ? parseFloat((todayRevenue / todayOrders.length).toFixed(2))
            : 0,
      },
      week: {
        revenue: parseFloat(weekRevenue.toFixed(2)),
        orders: weekOrders.length,
      },
      paymentBreakdown,
      dailyRevenue,
      inventory: {
        totalProducts,
        lowStockCount,
      },
      customers: {
        withOutstanding: outstandingCustomers,
      },
    })
  );
});

// @route   GET /api/analytics/top-products
export const getTopProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { days = 30 } = req.query;
  const since = new Date();
  since.setDate(since.getDate() - Number(days));

  const topProducts = await Order.aggregate([
    {
      $match: {
        shopId: new (require('mongoose').Types.ObjectId)(shopId),
        createdAt: { $gte: since },
        status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
      },
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        name: { $first: '$items.name' },
        totalQty: { $sum: '$items.qty' },
        totalRevenue: { $sum: '$items.total' },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: 10 },
  ]);

  res.json(ApiResponse.success('Top products', topProducts));
});

// @route   GET /api/analytics/sales-report
export const getSalesReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { startDate, endDate, groupBy = 'day' } = req.query;

  const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate as string) : new Date();

  const groupFormat =
    groupBy === 'month'
      ? { $dateToString: { format: '%Y-%m', date: '$createdAt' } }
      : { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };

  const report = await Order.aggregate([
    {
      $match: {
        shopId: new (require('mongoose').Types.ObjectId)(shopId),
        createdAt: { $gte: start, $lte: end },
        status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED },
      },
    },
    {
      $group: {
        _id: groupFormat,
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
        tax: { $sum: '$taxAmount' },
        discount: { $sum: '$discountAmount' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json(ApiResponse.success('Sales report', report));
});

// @route   GET /api/analytics/daily-item-sales
export const getDailyItemSales = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { date, page = '1', limit = '0' } = req.query;
  
  const queryDate = date ? new Date(date as string) : new Date();
  queryDate.setHours(0, 0, 0, 0);
  const nextDate = new Date(queryDate);
  nextDate.setDate(nextDate.getDate() + 1);

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);

  const basePipeline: any[] = [
    {
      $match: {
        shopId: new (require('mongoose').Types.ObjectId)(shopId),
        createdAt: { $gte: queryDate, $lt: nextDate },
        status: { $ne: APP_CONSTANTS.ORDER_STATUS.CANCELLED }
      }
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        name: { $first: '$items.name' },
        qty: { $sum: '$items.qty' },
        revenue: { $sum: { $subtract: [ { $multiply: ['$items.price', '$items.qty'] }, '$items.discount' ] } },
        profit: { 
          $sum: { 
            $subtract: [ 
              { $subtract: [ { $multiply: ['$items.price', '$items.qty'] }, '$items.discount' ] }, 
              { $multiply: [{ $ifNull: ['$items.costPrice', 0] }, '$items.qty'] } 
            ] 
          } 
        }
      }
    },
    { $sort: { revenue: -1 } }
  ];

  if (limitNum > 0) {
    basePipeline.push({
      $facet: {
        metadata: [{ $count: 'total' }],
        data: [{ $skip: (pageNum - 1) * limitNum }, { $limit: limitNum }]
      }
    });
    
    const result = await Order.aggregate(basePipeline);
    const totalCount = result[0]?.metadata[0]?.total || 0;
    const items = result[0]?.data || [];
    
    res.json(ApiResponse.success('Daily item sales', { items, totalCount }));
  } else {
    const items = await Order.aggregate(basePipeline);
    res.json(ApiResponse.success('Daily item sales', { items, totalCount: items.length }));
  }
});
