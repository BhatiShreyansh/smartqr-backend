import { Response } from 'express';
import { User } from '../models/User.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';

// @route   POST /api/staff
export const addStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, phone, password, role } = req.body;
  const shopId = req.user!.shopId;

  if (![APP_CONSTANTS.ROLES.MANAGER, APP_CONSTANTS.ROLES.CASHIER].includes(role)) {
    res.status(400).json(ApiResponse.error('Role must be manager or cashier', 400));
    return;
  }

  const existing = await User.findOne({ phone });
  if (existing) {
    res.status(409).json(ApiResponse.error('Phone already registered', 409));
    return;
  }

  const staff = await User.create({ name, phone, password, role, shopId });
  res.status(201).json(
    ApiResponse.success('Staff added', {
      _id: staff._id,
      name: staff.name,
      phone: staff.phone,
      role: staff.role,
    })
  );
});

// @route   GET /api/staff
export const getStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const staff = await User.find({
    shopId: req.user!.shopId,
    role: { $ne: APP_CONSTANTS.ROLES.OWNER },
  }).select('-password -refreshToken');

  res.json(ApiResponse.success('Staff fetched', staff));
});

// @route   PUT /api/staff/:id
export const updateStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  const staff = await User.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    { name: req.body.name, role: req.body.role, isActive: req.body.isActive },
    { new: true }
  ).select('-password -refreshToken');

  if (!staff) {
    res.status(404).json(ApiResponse.error('Staff not found', 404));
    return;
  }
  res.json(ApiResponse.success('Staff updated', staff));
});

// @route   PATCH /api/staff/:id/deactivate
export const deactivateStaff = asyncHandler(async (req: AuthRequest, res: Response) => {
  await User.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    { isActive: false }
  );
  res.json(ApiResponse.success('Staff deactivated'));
});
