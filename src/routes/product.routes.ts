import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts,
  getProductByQR,
} from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createProductSchema, updateProductSchema, updateStockSchema } from '../schemas/product.schema';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

router.use(authenticate, tenantMiddleware);

router.get('/low-stock', getLowStockProducts);
router.get('/qr/:qrCode', getProductByQR);

router.route('/')
  .get(getProducts)
  .post(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), validate(createProductSchema), createProduct);

router.route('/:id')
  .get(getProductById)
  .put(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), validate(updateProductSchema), updateProduct)
  .delete(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), deleteProduct);

router.patch('/:id/stock', authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), validate(updateStockSchema), updateStock);

export default router;
