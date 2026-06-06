import { Response } from 'express';
import { Customer } from '../models/Customer.model';
import { KhataTransaction } from '../models/KhataTransaction.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';

// @route   POST /api/customers
export const createCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const existing = await Customer.findOne({
    phone: req.body.phone,
    shopId: req.user!.shopId,
  });
  if (existing) {
    res.status(409).json(ApiResponse.error('Customer with this phone already exists', 409));
    return;
  }
  const customer = await Customer.create({ ...req.body, shopId: req.user!.shopId });
  res.status(201).json(ApiResponse.success('Customer created', customer));
});

// @route   GET /api/customers
export const getCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { search, page = 1, limit = 20, hasOutstanding } = req.query;
  const filter: Record<string, unknown> = { shopId: req.user!.shopId, isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  if (hasOutstanding === 'true') {
    filter.outstandingBalance = { $gt: 0 };
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ name: 1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Customer.countDocuments(filter),
  ]);

  res.json(ApiResponse.paginate(customers, total, pageNum, limitNum));
});

// @route   GET /api/customers/:id
export const getCustomerById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customer = await Customer.findOne({ _id: req.params.id, shopId: req.user!.shopId });
  if (!customer) {
    res.status(404).json(ApiResponse.error('Customer not found', 404));
    return;
  }
  res.json(ApiResponse.success('Customer fetched', customer));
});

// @route   PUT /api/customers/:id
export const updateCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!customer) {
    res.status(404).json(ApiResponse.error('Customer not found', 404));
    return;
  }
  res.json(ApiResponse.success('Customer updated', customer));
});

// @route   DELETE /api/customers/:id
export const deleteCustomer = asyncHandler(async (req: AuthRequest, res: Response) => {
  await Customer.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    { isActive: false }
  );
  res.json(ApiResponse.success('Customer deleted'));
});

// @route   GET /api/customers/:id/khata
export const getKhata = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = 1, limit = 30 } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);

  const [transactions, total, customer] = await Promise.all([
    KhataTransaction.find({
      customerId: req.params.id,
      shopId: req.user!.shopId,
    })
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    KhataTransaction.countDocuments({
      customerId: req.params.id,
      shopId: req.user!.shopId,
    }),
    Customer.findById(req.params.id),
  ]);

  res.json(
    ApiResponse.success('Khata fetched', {
      customer,
      transactions,
      outstandingBalance: customer?.outstandingBalance || 0,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
    })
  );
});

// @route   POST /api/customers/:id/khata/payment
export const addKhataPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { amount, description } = req.body;
  const customer = await Customer.findOne({ _id: req.params.id, shopId: req.user!.shopId });

  if (!customer) {
    res.status(404).json(ApiResponse.error('Customer not found', 404));
    return;
  }

  if (amount > customer.outstandingBalance) {
    res.status(400).json(
      ApiResponse.error(
        `Payment amount (₹${amount}) exceeds outstanding balance (₹${customer.outstandingBalance})`,
        400
      )
    );
    return;
  }

  const newBalance = customer.outstandingBalance - amount;

  await Customer.findByIdAndUpdate(customer._id, {
    $inc: { outstandingBalance: -amount },
  });

  const transaction = await KhataTransaction.create({
    shopId: req.user!.shopId,
    customerId: customer._id,
    type: APP_CONSTANTS.KHATA_TYPES.DEBIT,
    amount,
    description: description || 'Payment received',
    balanceAfter: newBalance,
    createdBy: req.user!._id,
  });

  res.status(201).json(
    ApiResponse.success('Payment recorded', {
      transaction,
      newBalance,
    })
  );
});
