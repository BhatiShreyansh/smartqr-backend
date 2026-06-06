import { Router } from 'express';
import { generateInvoice, getInvoiceHistory } from '../controllers/invoice.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { tenantMiddleware } from '../middlewares/tenant.middleware';

const router = Router();

router.use(authenticate, tenantMiddleware);

router.get('/history', getInvoiceHistory);
router.get('/orders/:id/invoice', generateInvoice);

export default router;
