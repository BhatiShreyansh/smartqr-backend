import { Response } from 'express';
import { Category } from '../models/Category.model';
import { Product } from '../models/Product.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { AuthRequest } from '../middlewares/auth.middleware';


// POST /api/categories
export const createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { name, description, image } = req.body;

  const existing = await Category.findOne({ shopId, name: { $regex: new RegExp(`^${name}$`, 'i') } });
  if (existing) {
    throw new Error('An error occurred');
  }

  const category = await Category.create({ shopId, name, description, image });
  res.status(201).json(ApiResponse.success('Category created successfully', category));
});

// GET /api/categories
export const getCategories = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { isActive } = req.query;

  const query: Record<string, unknown> = { shopId };
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const categories = await Category.find(query).sort({ name: 1 }).lean();

  // Get product count per category
  const categoriesWithCount = await Promise.all(
    categories.map(async (cat) => {
      const productCount = await Product.countDocuments({ shopId, category: cat._id, isActive: true });
      return { ...cat, productCount };
    })
  );

  res.status(200).json(ApiResponse.success('Categories fetched successfully', categoriesWithCount));
});

// GET /api/categories/:id
export const getCategoryById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const category = await Category.findOne({ _id: req.params.id, shopId });

  if (!category) {
    throw new Error('An error occurred');
  }

  const productCount = await Product.countDocuments({ shopId, category: category._id, isActive: true });
  res.status(200).json(ApiResponse.success('Category fetched successfully', { ...category.toJSON(), productCount }));
});

// PUT /api/categories/:id
export const updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const { name, description, image, isActive } = req.body;

  if (name) {
    const existing = await Category.findOne({
      shopId,
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      _id: { $ne: req.params.id },
    });
    if (existing) throw new Error('An error occurred');
  }

  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, shopId },
    { $set: { name, description, image, isActive } },
    { new: true, runValidators: true }
  );

  if (!category) {
    throw new Error('An error occurred');
  }

  res.status(200).json(ApiResponse.success('Category updated successfully', category));
});

// DELETE /api/categories/:id
export const deleteCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;

  // Check if any active products use this category
  const productCount = await Product.countDocuments({ shopId, category: req.params.id, isActive: true });
  if (productCount > 0) {
    res.status(400).json(ApiResponse.error('Cannot delete category with active products. Reassign them first.', 400));
    return;
  }

  const category = await Category.findOneAndDelete({ _id: req.params.id, shopId });

  if (!category) {
    throw new Error('An error occurred');
  }

  res.status(200).json(ApiResponse.success('Category deleted successfully'));
});
