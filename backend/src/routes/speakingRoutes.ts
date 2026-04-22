import { Router } from 'express';
import multer from 'multer';
import { submitSpeaking, getSpeakingHistory } from '../controllers/speakingController';
import { authMiddleware } from '../middleware/authMiddleware';

const upload = multer({ dest: 'uploads/' });
const router = Router();

router.post('/submit', authMiddleware, upload.single('audio'), submitSpeaking);
router.get('/history', authMiddleware, getSpeakingHistory);

export default router;
