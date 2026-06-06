import { Router } from 'express';
import { Shop } from '../models/Shop.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticate, ownerOnly } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Response } from 'express';

const router = Router();
router.use(authenticate, tenantMiddleware);

// GET shop profile
router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const shop = await Shop.findById(req.user!.shopId);
    res.json(ApiResponse.success('Shop fetched', shop));
  })
);

// PUT update shop
router.put(
  '/',
  ownerOnly,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const shop = await Shop.findByIdAndUpdate(req.user!.shopId, req.body, { new: true, runValidators: true });
    res.json(ApiResponse.success('Shop updated', shop));
  })
);

export default router;
