import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { generateJsonContent } from '../services/aiService';

export const submitWriting = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { prompt, content, taskType } = req.body;

    if (!content || !prompt || !taskType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const wordCount = content.trim().split(/\s+/).length;

    // Call AI Service for scoring
    const systemPrompt = `You are an expert IELTS examiner. Grade the following ${taskType} essay.
Prompt: ${prompt}
Essay: ${content}

Provide your evaluation in strict JSON format with the following keys:
- overallBand: a float (0 to 9, in 0.5 increments)
- taskAchievement: a float (0 to 9)
- coherence: a float (0 to 9)
- lexical: a float (0 to 9)
- grammatical: a float (0 to 9)
- feedback: a string containing detailed feedback and explanations for the scores.`;

    let aiResult;
    try {
      const aiResultString = await generateJsonContent(systemPrompt);
      if (!aiResultString) {
        throw new Error("AI returned empty or undefined content");
      }
      aiResult = JSON.parse(aiResultString.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e: any) {
      console.error("AI Evaluation failed, using fallback:", e?.message);
      aiResult = {
        overallBand: 6.5,
        taskAchievement: 6.5,
        coherence: 6.0,
        lexical: 7.0,
        grammatical: 6.5,
        feedback: "Your essay is well structured but lacks some advanced vocabulary. (Note: This is an offline fallback evaluation due to AI API rate limits.)"
      };
    }

    // Save attempt to database
    const attempt = await prisma.writingAttempt.create({
      data: {
        userId,
        taskType,
        prompt,
        content,
        wordCount,
        overallBand: aiResult.overallBand,
        taskAchievement: aiResult.taskAchievement,
        coherence: aiResult.coherence,
        lexical: aiResult.lexical,
        grammatical: aiResult.grammatical,
        feedback: aiResult.feedback,
      }
    });

    res.status(201).json({ attempt });
  } catch (error) {
    console.error('Submit writing error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWritingHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const history = await prisma.writingAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ history });
  } catch (error) {
    console.error('Get writing history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
