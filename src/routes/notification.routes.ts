import { Router } from 'express';
import { Notification } from '../models/Notification.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticate } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Response } from 'express';

const router = Router();
router.use(authenticate, tenantMiddleware);

// GET notifications
router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ shopId: req.user!.shopId })
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Notification.countDocuments({ shopId: req.user!.shopId }),
      Notification.countDocuments({ shopId: req.user!.shopId, isRead: false }),
    ]);

    res.json(ApiResponse.success('Notifications fetched', { notifications, unreadCount, total }));
  })
);

// PATCH mark as read
router.patch(
  '/:id/read',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, shopId: req.user!.shopId },
      { isRead: true, readAt: new Date() }
    );
    res.json(ApiResponse.success('Marked as read'));
  })
);

// PATCH mark all as read
router.patch(
  '/mark-all-read',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    await Notification.updateMany(
      { shopId: req.user!.shopId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    res.json(ApiResponse.success('All notifications marked as read'));
  })
);

export default router;
