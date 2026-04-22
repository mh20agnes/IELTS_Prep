import { Router } from 'express';
import { generateTestContent } from '../controllers/testGenController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.get('/generate', authMiddleware, generateTestContent);

export default router;
