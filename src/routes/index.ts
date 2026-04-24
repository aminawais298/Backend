import { Router } from 'express';
import authRoutes from './auth.routes';
import studentRoutes from './student.routes';
import programRoutes from './program.routes';
import applicationRoutes from './application.routes';
import dashboardRoutes from './dashboard.routes';
import { authenticate } from '../middleware/authentication';
import * as paymentController from '../controllers/paymentController';

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/programs', programRoutes);
router.use('/applications', applicationRoutes);
router.use('/dashboard', dashboardRoutes);

router.post('/payments/initiate', authenticate, paymentController.initiatePayment);
router.post('/payments/webhook', paymentController.webhookHandler);
router.get('/payments/me', authenticate, paymentController.getMyPayments);

export default router;
