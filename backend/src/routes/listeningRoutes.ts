import { Router } from 'express';
import { submitListening, getListeningHistory } from '../controllers/listeningController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/submit', authMiddleware, submitListening);
router.get('/history', authMiddleware, getListeningHistory);

export default router;
