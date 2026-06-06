import { Router } from 'express';
import {
  getDashboard,
  getSalesReport,
  getTopProducts,
  getDailyItemSales,
} from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

router.use(authenticate, tenantMiddleware);

router.get('/dashboard', getDashboard);
router.get('/sales', authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), getSalesReport);
router.get('/top-products', authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), getTopProducts);
router.get('/daily-item-sales', authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), getDailyItemSales);

export default router;
