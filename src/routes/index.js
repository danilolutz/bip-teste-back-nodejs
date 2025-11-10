import { Router } from 'express';
import authRoutes from '../auth/auth-routes.js';
import customerRoutes from '../customers/customer-routes.js';
import accountRoutes from '../accounts/account-routes.js';
import transactionRoutes from '../transactions/transaction-routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/accounts', accountRoutes);
router.use('/transactions', transactionRoutes);

export default router;
