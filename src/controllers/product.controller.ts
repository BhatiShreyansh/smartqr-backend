import { Response } from 'express';
import { Product } from '../models/Product.model';
import { ApiResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';

// @route   POST /api/products
// @desc    Create product
// @access  Private (owner, manager)
export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const product = await Product.create({ ...req.body, shopId });
  res.status(201).json(ApiResponse.success('Product created successfully', product));
});

// @route   GET /api/products
// @desc    Get all products with search, filter, pagination
// @access  Private
export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const shopId = req.user!.shopId;
  const {
    search,
    category,
    lowStock,
    isActive = 'true',
    page = 1,
    limit = APP_CONSTANTS.PAGINATION.DEFAULT_LIMIT,
  } = req.query;

  const filter: Record<string, unknown> = {
    shopId,
    isActive: isActive === 'true',
  };

  if (search) {
    filter.$text = { $search: search as string };
  }

  if (category) {
    filter.category = category;
  }

  if (lowStock === 'true') {
    filter.$expr = { $lte: ['$stock', '$minStock'] };
  }

  const pageNum = Number(page);
  const limitNum = Math.min(Number(limit), APP_CONSTANTS.PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name color').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json(ApiResponse.paginate(products, total, pageNum, limitNum, 'Products fetched'));
});

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Private
export const getProductById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({
    _id: req.params.id,
    shopId: req.user!.shopId,
  }).populate('category', 'name color');

  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found', 404));
    return;
  }
  res.json(ApiResponse.success('Product fetched', product));
});

// @route   GET /api/products/qr/:qrCode
// @desc    Get product by QR code (for billing scanner)
// @access  Private
export const getProductByQR = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({
    qrCode: req.params.qrCode,
    shopId: req.user!.shopId,
    isActive: true,
  });

  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found for this QR code', 404));
    return;
  }
  res.json(ApiResponse.success('Product found', product));
});

// @route   GET /api/products/barcode/:barcode
// @desc    Get product by barcode
// @access  Private
export const getProductByBarcode = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({
    barcode: req.params.barcode,
    shopId: req.user!.shopId,
    isActive: true,
  });

  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found for this barcode', 404));
    return;
  }
  res.json(ApiResponse.success('Product found', product));
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (owner, manager)
export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    req.body,
    { new: true, runValidators: true }
  );

  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found', 404));
    return;
  }
  res.json(ApiResponse.success('Product updated', product));
});

// @route   PATCH /api/products/:id/stock
// @desc    Update stock quantity
// @access  Private (owner, manager)
export const updateStock = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { quantity, operation = 'set' } = req.body;

  const product = await Product.findOne({ _id: req.params.id, shopId: req.user!.shopId });
  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found', 404));
    return;
  }

  if (operation === 'add') {
    product.stock += quantity;
  } else if (operation === 'subtract') {
    if (product.stock < quantity) {
      res.status(400).json(ApiResponse.error('Insufficient stock', 400));
      return;
    }
    product.stock -= quantity;
  } else {
    product.stock = quantity;
  }

  await product.save();
  res.json(ApiResponse.success('Stock updated', { stock: product.stock }));
});

// @route   DELETE /api/products/:id
// @desc    Soft delete product
// @access  Private (owner, manager)
export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, shopId: req.user!.shopId },
    { isActive: false },
    { new: true }
  );

  if (!product) {
    res.status(404).json(ApiResponse.error('Product not found', 404));
    return;
  }
  res.json(ApiResponse.success('Product deleted', null));
});

// @route   GET /api/products/low-stock
// @desc    Get low stock products
// @access  Private
export const getLowStockProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const products = await Product.find({
    shopId: req.user!.shopId,
    isActive: true,
    $expr: { $lte: ['$stock', '$minStock'] },
  }).sort({ stock: 1 });

  res.json(ApiResponse.success('Low stock products', products));
});
