import { Router } from 'express';
import * as programController from '../controllers/programController';

const router = Router();

router.get('/', programController.getAllPrograms);
router.get('/:programId', programController.getProgramById);
router.get('/:programId/cohort', programController.getCohortMembers);

export default router;
