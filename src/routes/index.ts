import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import orderRoutes from './order.routes';
import customerRoutes from './customer.routes';
import staffRoutes from './staff.routes';
import analyticsRoutes from './analytics.routes';
import notificationRoutes from './notification.routes';
import invoiceRoutes from './invoice.routes';
import expenseRoutes from './expense.routes';
import uploadRoutes from './upload.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/customers', customerRoutes);
router.use('/staff', staffRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/expenses', expenseRoutes);
router.use('/upload', uploadRoutes);

// API info endpoint
router.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'SmartQR Billing ERP API',
    version: '1.0.0',
    endpoints: [
      '/api/auth',
      '/api/products',
      '/api/categories',
      '/api/orders',
      '/api/customers',
      '/api/staff',
      '/api/analytics',
      '/api/notifications',
      '/api/invoices',
      '/api/expenses',
    ],
  });
});

export default router;
