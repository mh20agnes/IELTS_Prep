import { Router } from 'express';
import { submitWriting, getWritingHistory } from '../controllers/writingController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/submit', authMiddleware, submitWriting);
router.get('/history', authMiddleware, getWritingHistory);

export default router;
