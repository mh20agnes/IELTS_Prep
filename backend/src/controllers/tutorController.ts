import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { generateContent } from '../services/aiService';

export const chatWithTutor = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Save user message
    await prisma.aiChatMessage.create({
      data: {
        userId,
        role: 'user',
        content: message
      }
    });

    // Fetch previous context
    const history = await prisma.aiChatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      take: 10 // last 10 messages for context
    });

    let promptContext = "Previous conversation:\n";
    history.forEach(msg => {
      promptContext += `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}\n`;
    });
    promptContext += `\nStudent's new message: ${message}\nTutor:`;

    const systemPrompt = `You are a friendly, highly experienced IELTS tutor. You help students improve their English for the IELTS exam. Keep your answers concise, encouraging, and focused on IELTS strategies, grammar, and vocabulary.`;

    let aiResponse;
    try {
      aiResponse = await generateContent(promptContext, systemPrompt);
      if (!aiResponse) throw new Error("Empty response from AI");
    } catch (e: any) {
      console.error("AI Evaluation failed, using fallback:", e?.message);
      aiResponse = "I'm currently experiencing high demand. However, I noticed you're working hard! Keep practicing your vocabulary and sentence structures. (Note: This is an offline fallback response due to AI API rate limits.)";
    }

    // Save AI response
    const aiMessage = await prisma.aiChatMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: aiResponse
      }
    });

    res.json({ message: aiMessage });
  } catch (error) {
    console.error('Chat with tutor error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getChatHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const history = await prisma.aiChatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' }
    });
    res.json({ history });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
