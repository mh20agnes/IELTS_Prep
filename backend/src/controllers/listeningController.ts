import { Request, Response } from 'express';
import prisma from '../prismaClient';

export const submitListening = async (req: Request, res: Response) => {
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

    // Simple band calculation for listening
    const score = (correctCount / totalQuestions) * 9.0;

    const attempt = await prisma.listeningAttempt.create({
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
    console.error('Submit listening error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getListeningHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const history = await prisma.listeningAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ history });
  } catch (error) {
    console.error('Get listening history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
