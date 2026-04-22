import { Request, Response } from 'express';
import { generateUniqueTest } from '../services/testGeneratorService';

export const generateTestContent = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { module, subType } = req.query;

    if (!module || typeof module !== 'string') {
      return res.status(400).json({ error: 'Module query parameter is required' });
    }

    const test = await generateUniqueTest(userId, module, (subType as string) || 'General');

    res.json({ test });
  } catch (error) {
    console.error('Test generation error:', error);
    res.status(500).json({ error: 'Failed to generate a unique test. Please try again.' });
  }
};
