import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import writingRoutes from './routes/writingRoutes';
import speakingRoutes from './routes/speakingRoutes';
import tutorRoutes from './routes/tutorRoutes';
import studyPlanRoutes from './routes/studyPlanRoutes';
import readingRoutes from './routes/readingRoutes';
import listeningRoutes from './routes/listeningRoutes';
import testGenRoutes from './routes/testGenRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/writing', writingRoutes);
app.use('/api/speaking', speakingRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/study-plan', studyPlanRoutes);
app.use('/api/reading', readingRoutes);
app.use('/api/listening', listeningRoutes);
app.use('/api/test-gen', testGenRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'IELTS Prep API is running.' });
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

module.exports = app;
