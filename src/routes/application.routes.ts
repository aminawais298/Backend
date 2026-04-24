import { Router } from 'express';
import * as applicationController from '../controllers/applicationController';
import { authenticate } from '../middleware/authentication';
import { validate, schemas } from '../middleware/validation';

const router = Router();

router.post('/', authenticate, validate(schemas.application), applicationController.submitApplication);
router.get('/me', authenticate, applicationController.getMyApplications);
router.get('/:applicationId', authenticate, applicationController.getApplicationById);

export default router;
