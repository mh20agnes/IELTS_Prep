import { Router } from 'express';
import { submitReading, getReadingHistory } from '../controllers/readingController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/submit', authMiddleware, submitReading);
router.get('/history', authMiddleware, getReadingHistory);

export default router;
