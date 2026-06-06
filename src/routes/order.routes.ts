import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
  getTodayOrders,
} from '../controllers/order.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createOrderSchema, returnOrderSchema } from '../schemas/order.schema';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

router.use(authenticate, tenantMiddleware);

router.get('/daily', getTodayOrders);

router.route('/')
  .get(getOrders)
  .post(validate(createOrderSchema), createOrder);

router.route('/:id')
  .get(getOrderById)
  .delete(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), cancelOrder);


export default router;
