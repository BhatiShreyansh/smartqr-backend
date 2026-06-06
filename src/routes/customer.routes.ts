import { Router } from 'express';
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  addKhataPayment,
  getKhata,
} from '../controllers/customer.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

router.use(authenticate, tenantMiddleware);


router.route('/')
  .get(getCustomers)
  .post(createCustomer);

router.route('/:id')
  .get(getCustomerById)
  .put(updateCustomer)
  .delete(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), deleteCustomer);

router.post('/:id/khata', addKhataPayment);
router.get('/:id/khata', getKhata);

export default router;
