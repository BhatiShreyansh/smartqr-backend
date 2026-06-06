import { Request, Response } from 'express';
import { Expense } from '../models/Expense.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';

// @route   POST /api/expenses
// @desc    Add a new expense
export const addExpense = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const staffId = req.user!._id;
  const { amount, category, description, paymentMethod, date } = req.body;

  const expense = await Expense.create({
    shopId,
    staffId,
    amount,
    category,
    description,
    paymentMethod,
    date: date ? new Date(date) : new Date(),
  });

  res.status(201).json(ApiResponse.success('Expense added successfully', expense));
});

// @route   GET /api/expenses
// @desc    Get expenses with filtering (date range, category)
export const getExpenses = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { startDate, endDate, category, page = '1', limit = '20' } = req.query;

  const query: any = { shopId };

  // Date filtering
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate as string);
    if (endDate) {
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999);
      query.date.$lte = end;
    }
  } else {
    // Default to today if no date provided
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    query.date = { $gte: today, $lt: tomorrow };
  }

  // Category filtering
  if (category) {
    query.category = category;
  }

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const [expenses, totalCount] = await Promise.all([
    Expense.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('staffId', 'name'),
    Expense.countDocuments(query),
  ]);

  // Calculate total amount for the filtered query
  const totalAmountResult = await Expense.aggregate([
    { $match: query },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const totalAmount = totalAmountResult.length > 0 ? totalAmountResult[0].total : 0;

  res.json(
    ApiResponse.success('Expenses retrieved', {
      expenses,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalCount / limitNum),
      },
      summary: {
        totalAmount
      }
    })
  );
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
export const deleteExpense = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { id } = req.params;

  const expense = await Expense.findOneAndDelete({ _id: id, shopId });

  if (!expense) {
    res.status(404).json(ApiResponse.error('Expense not found'));
    return;
  }

  res.json(ApiResponse.success('Expense deleted successfully'));
});
