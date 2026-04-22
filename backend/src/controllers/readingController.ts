import { Request, Response } from 'express';
import prisma from '../prismaClient';

export const submitReading = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { testId, answers, questions } = req.body;

    if (!testId || !answers || !questions) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let correctCount = 0;
    const totalQuestions = questions.length;

    questions.forEach((q: any) => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    // Simple band calculation for reading (just for mock purposes, actual IELTS is scaled)
    const score = (correctCount / totalQuestions) * 9.0;

    const attempt = await prisma.readingAttempt.create({
      data: {
        userId,
        testId,
        score,
        correctAnswers: correctCount,
        totalQuestions,
        details: JSON.stringify({ answers, questions })
      }
    });

    res.status(201).json({ attempt });
  } catch (error) {
    console.error('Submit reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getReadingHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const history = await prisma.readingAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ history });
  } catch (error) {
    console.error('Get reading history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
