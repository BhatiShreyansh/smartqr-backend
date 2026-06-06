import { Router } from 'express';
import { addExpense, getExpenses, deleteExpense } from '../controllers/expense.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { APP_CONSTANTS } from '../config/constants';

const router = Router();

// All expense routes require authentication
router.use(authenticate);

router.route('/')
  .post(addExpense)
  .get(getExpenses);

// Only owners and managers can delete expenses
router.route('/:id')
  .delete(authorize(APP_CONSTANTS.ROLES.OWNER, APP_CONSTANTS.ROLES.MANAGER), deleteExpense);

export default router;
