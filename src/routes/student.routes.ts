import { Router } from 'express';
import * as studentController from '../controllers/studentController';
import { authenticate } from '../middleware/authentication';
import { validate, schemas } from '../middleware/validation';

const router = Router();

router.get('/me', authenticate, studentController.getMyProfile);
router.put('/me', authenticate, validate(schemas.updateStudent), studentController.updateMyProfile);
router.get('/me/dashboard', authenticate, studentController.getMyDashboard);
router.get('/me/business-logs', authenticate, studentController.getMyBusinessLogs);
router.post('/me/business-logs', authenticate, validate(schemas.businessLog), studentController.createBusinessLog);
router.get('/:studentId/profile', studentController.getStudentProfile);

export default router;
