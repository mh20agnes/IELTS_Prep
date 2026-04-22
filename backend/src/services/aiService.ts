import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Cascade of models to try — if one is rate-limited, try the next
const MODEL_CASCADE = [
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

const withModelCascade = async <T>(
  fn: (model: string) => Promise<T>,
  retries = 2
): Promise<T> => {
  const errors: string[] = [];
  
  for (const model of MODEL_CASCADE) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        return await fn(model);
      } catch (error: any) {
        const status = error?.status;
        const msg = error?.message || String(error);
        errors.push(`${model} attempt ${attempt}: ${status || 'unknown'}`);
        
        if (status === 429) {
          // Rate limited on this model — try next model immediately
          console.warn(`Rate limit on ${model}. Trying next model...`);
          break; // break inner retry loop, move to next model
        } else if (status === 503) {
          // Service unavailable — wait briefly and retry same model
          console.warn(`${model} unavailable. Retrying in 2s...`);
          await sleep(2000);
        } else if (status === 404) {
          // Model not found — skip to next immediately
          console.warn(`${model} not found. Skipping...`);
          break;
        } else {
          // Unknown error — throw immediately
          throw error;
        }
      }
    }
  }
  
  throw new Error(`All models exhausted. Errors: ${errors.join(' | ')}`);
};

export const generateContent = async (prompt: string, systemInstruction?: string) => {
  try {
    const response = await withModelCascade((model) => ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    }));
    return response.text;
  } catch (error) {
    console.error('Error generating AI content:', error);
    throw error;
  }
};

export const generateJsonContent = async (prompt: string, systemInstruction?: string) => {
  try {
    const response = await withModelCascade((model) => ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
      }
    }));
    return response.text;
  } catch (error) {
    console.error('Error generating JSON AI content:', error);
    throw error;
  }
};
