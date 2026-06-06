import { Router } from 'express';
import {
  addStaff,
  getStaff,
  updateStaff,
  deactivateStaff,
} from '../controllers/staff.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

router.use(authenticate, tenantMiddleware);

router.route('/')
  .get(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), getStaff)
  .post(authorize(APP_CONSTANTS.ROLES.OWNER), addStaff);

router.put('/:id', authorize(APP_CONSTANTS.ROLES.OWNER), updateStaff);
router.patch('/:id/deactivate', authorize(APP_CONSTANTS.ROLES.OWNER), deactivateStaff);

export default router;
