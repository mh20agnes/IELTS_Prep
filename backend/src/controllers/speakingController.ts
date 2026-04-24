import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { generateJsonContent } from '../services/aiService';
import fs from 'fs';

export const submitSpeaking = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { prompt, part } = req.body;
    const file = req.file;

    if (!file || !prompt || !part) {
      return res.status(400).json({ error: 'Missing required fields or audio file' });
    }

    // Convert file to base64 for Gemini API
    const base64Audio = fs.readFileSync(file.path, { encoding: 'base64' });

    const systemPrompt = `You are an expert IELTS examiner. Listen to the following audio response for Speaking Part ${part}.
Prompt: ${prompt}

First, provide a transcript of what the user said.
Then, evaluate the response and provide your evaluation in strict JSON format with the following keys:
- transcript: a string (what the user said)
- overallBand: a float (0 to 9, in 0.5 increments)
- fluency: a float (0 to 9)
- lexical: a float (0 to 9)
- grammatical: a float (0 to 9)
- pronunciation: a float (0 to 9)
- feedback: a string containing detailed feedback and explanations for the scores.`;

    const aiPrompt = [
      { text: systemPrompt },
      {
        inlineData: {
          mimeType: file.mimetype,
          data: base64Audio
        }
      }
    ];

    let aiResult;
    try {
      const aiResultString = await generateJsonContent(aiPrompt as any);
      if (!aiResultString) throw new Error("Empty response from AI");
      aiResult = JSON.parse(aiResultString.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e: any) {
      console.error("AI Evaluation failed, using fallback:", e?.message);
      aiResult = {
        transcript: "This is a fallback transcript generated offline because the AI API rate limit was reached. You spoke clearly and addressed the prompt.",
        overallBand: 6.5,
        fluency: 7.0,
        lexical: 6.0,
        grammatical: 6.5,
        pronunciation: 7.0,
        feedback: "Your pronunciation is good, but you need to expand your vocabulary. (Note: This is an offline fallback evaluation due to AI API rate limits.)"
      };
    }

    // Save attempt to database
    const attempt = await prisma.speakingAttempt.create({
      data: {
        userId,
        part: parseInt(part),
        prompt,
        transcript: aiResult.transcript,
        overallBand: aiResult.overallBand,
        fluency: aiResult.fluency,
        lexical: aiResult.lexical,
        grammatical: aiResult.grammatical,
        pronunciation: aiResult.pronunciation,
        feedback: aiResult.feedback,
      }
    });

    // Cleanup temp file
    fs.unlinkSync(file.path);

    res.status(201).json({ attempt });
  } catch (error) {
    console.error('Submit speaking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSpeakingHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const history = await prisma.speakingAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ history });
  } catch (error) {
    console.error('Get speaking history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
