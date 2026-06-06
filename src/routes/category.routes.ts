import { Router } from 'express';
import { Category } from '../models/Category.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticate, managerOrOwner } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Response } from 'express';

const router = Router();
router.use(authenticate, tenantMiddleware);

// GET all categories
router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const categories = await Category.find({ shopId: req.user!.shopId, isActive: true }).sort({ name: 1 });
    res.json(ApiResponse.success('Categories fetched', categories));
  })
);

// POST create category
router.post(
  '/',
  managerOrOwner,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await Category.create({ ...req.body, shopId: req.user!.shopId });
    res.status(201).json(ApiResponse.success('Category created', category));
  })
);

// PUT update category
router.put(
  '/:id',
  managerOrOwner,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, shopId: req.user!.shopId },
      req.body,
      { new: true }
    );
    if (!category) {
      res.status(404).json(ApiResponse.error('Category not found', 404));
      return;
    }
    res.json(ApiResponse.success('Category updated', category));
  })
);

// DELETE category
router.delete(
  '/:id',
  managerOrOwner,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    await Category.findOneAndUpdate(
      { _id: req.params.id, shopId: req.user!.shopId },
      { isActive: false }
    );
    res.json(ApiResponse.success('Category deleted'));
  })
);

export default router;
