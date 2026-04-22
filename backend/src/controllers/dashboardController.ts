import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // 1. Fetch user to get target band
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { targetBand: true }
    });

    // 2. Fetch all attempts for counts and averages
    const [writing, speaking, reading, listening] = await Promise.all([
      prisma.writingAttempt.findMany({ where: { userId }, select: { overallBand: true, createdAt: true } }),
      prisma.speakingAttempt.findMany({ where: { userId }, select: { overallBand: true, createdAt: true } }),
      prisma.readingAttempt.findMany({ where: { userId }, select: { score: true, createdAt: true } }),
      prisma.listeningAttempt.findMany({ where: { userId }, select: { score: true, createdAt: true } }),
    ]);

    const allAttempts = [
      ...writing.map(a => ({ band: a.overallBand, date: a.createdAt })),
      ...speaking.map(a => ({ band: a.overallBand, date: a.createdAt })),
      ...reading.map(a => ({ band: a.score, date: a.createdAt })),
      ...listening.map(a => ({ band: a.score, date: a.createdAt })),
    ];

    // Sort by date
    allAttempts.sort((a, b) => a.date.getTime() - b.date.getTime());

    const totalSessions = allAttempts.length;
    
    // Average Band Score
    const bandsWithScores = allAttempts.filter(a => a.band !== null && a.band !== undefined);
    const avgBand = bandsWithScores.length > 0 
      ? (bandsWithScores.reduce((acc, curr) => acc + (curr.band || 0), 0) / bandsWithScores.length).toFixed(1)
      : '0.0';

    // Study Hours - Rough estimate: 20 mins per session?
    const studyHours = Math.ceil((totalSessions * 20) / 60);

    // Target Band
    const targetBand = user?.targetBand || 7.5;

    // Recent Performance (last 7 days of activity)
    // We'll group by day for the last 7 days that had activity
    const last7Days: any[] = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // For the chart, we want the last 7 distinct days or just the last 7 entries
    // Let's just take the last 7 attempts for simplicity in the trend line
    const chartData = allAttempts.slice(-7).map(a => ({
      name: days[a.date.getDay()],
      score: a.band || 0
    }));

    // If less than 7, fill with some default or just leave as is
    // Let's fill from the back with 0s if needed to make it look like a week
    while (chartData.length < 7 && chartData.length > 0) {
        chartData.unshift({ name: '---', score: 0 });
    }

    res.json({
      stats: {
        totalSessions,
        avgBand,
        studyHours,
        targetBand
      },
      chartData: chartData.length > 0 ? chartData : [
        { name: 'Mon', score: 0 },
        { name: 'Tue', score: 0 },
        { name: 'Wed', score: 0 },
        { name: 'Thu', score: 0 },
        { name: 'Fri', score: 0 },
        { name: 'Sat', score: 0 },
        { name: 'Sun', score: 0 },
      ]
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
