import { Router } from 'express';
import { chatWithTutor, getChatHistory } from '../controllers/tutorController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/chat', authMiddleware, chatWithTutor);
router.get('/history', authMiddleware, getChatHistory);

export default router;
