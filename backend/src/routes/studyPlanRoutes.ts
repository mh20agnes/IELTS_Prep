import { Router } from 'express';
import { generateStudyPlan, getStudyPlan } from '../controllers/studyPlanController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/generate', authMiddleware, generateStudyPlan);
router.get('/', authMiddleware, getStudyPlan);

export default router;
