import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController';
import { authenticate } from '../middleware/authentication';

const router = Router();

router.get('/student', authenticate, dashboardController.getStudentDashboard);

export default router;
