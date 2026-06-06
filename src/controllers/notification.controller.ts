import { Response } from 'express';
import { Notification } from '../models/Notification.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { AuthRequest } from '../middlewares/auth.middleware';


// GET /api/notifications
export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { page = '1', limit = '20', isRead, category } = req.query as Record<string, string | undefined>;

  const pageNum = parseInt(page) || 1;
  const limitNum = Math.min(parseInt(limit) || 20, 100);
  const skip = (pageNum - 1) * limitNum;

  const query: Record<string, unknown> = { shopId };
  if (isRead !== undefined) query.isRead = isRead === 'true';
  if (category) query.category = category;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Notification.countDocuments(query),
    Notification.countDocuments({ shopId, isRead: false }),
  ]);

  res.status(200).json(ApiResponse.success('Success'));
});

// PATCH /api/notifications/:id/read
export const markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, shopId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new Error('An error occurred');
  }

  res.status(200).json(ApiResponse.success('Notification marked as read', notification));
});

// PATCH /api/notifications/mark-all-read
export const markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  const result = await Notification.updateMany({ shopId, isRead: false }, { isRead: true });

  res.status(200).json(ApiResponse.success(`${result.modifiedCount} notifications marked as read`));
});

// DELETE /api/notifications/:id
export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  const notification = await Notification.findOneAndDelete({ _id: req.params.id, shopId });

  if (!notification) {
    throw new Error('An error occurred');
  }

  res.status(200).json(ApiResponse.success('Notification deleted'));
});

// DELETE /api/notifications/clear-all
export const clearAllNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  const result = await Notification.deleteMany({ shopId, isRead: true });

  res.status(200).json(ApiResponse.success(`${result.deletedCount} read notifications cleared`));
});
