import crypto from 'crypto';
import prisma from '../prismaClient';
import { generateJsonContent } from './aiService';

const hashString = (str: string) => {
  return crypto.createHash('sha256').update(str).digest('hex');
};

const getDuplicateTopics = async (userId: string, module: string) => {
  const history = await prisma.generatedTest.findMany({
    where: { userId, module },
    select: { topic: true }
  });
  return history.map(h => h.topic);
};

export const generateUniqueTest = async (userId: string, module: string, subType: string) => {
  const pastTopics = await getDuplicateTopics(userId, module);
  const avoidPrompt = pastTopics.length > 0 
    ? `\nIMPORTANT: Do NOT use any of these topics: ${pastTopics.join(', ')}.` 
    : '';

  const seed = Math.floor(Math.random() * 1000000);

  let systemPrompt = '';
  if (module === 'writing') {
    systemPrompt = `You are an expert IELTS test creator. Generate a unique IELTS Writing ${subType} prompt.
Use a random seed of ${seed} to ensure maximum novelty. ${avoidPrompt}

Return strictly JSON:
{
  "title": "String (A short title for the topic)",
  "prompt": "String (The full IELTS essay/letter/graph prompt text)",
  "topic": "String (The core theme, e.g. 'Environment', 'Space Exploration')"
}`;
  } else if (module === 'speaking') {
    systemPrompt = `You are an expert IELTS examiner. Generate a unique IELTS Speaking ${subType} question set.
Use a random seed of ${seed} to ensure novelty. ${avoidPrompt}

Return strictly JSON:
{
  "title": "String (Short title)",
  "prompt": "String (The full question or cue card)",
  "topic": "String (The core theme)"
}`;
  } else if (module === 'reading') {
    systemPrompt = `You are an expert IELTS test creator. Generate a unique, challenging IELTS Academic Reading passage (about 400 words) and 3 related questions (a mix of multiple-choice and True/False/Not Given).
Use a random seed of ${seed} for novelty. ${avoidPrompt}

Return strictly JSON:
{
  "title": "String",
  "topic": "String",
  "content": "String (The reading passage with paragraphs)",
  "questions": [
    {
      "id": 1,
      "type": "String (multiple-choice or true-false-not-given)",
      "text": "String (The question)",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "String (Must match one option exactly)",
      "explanation": "String (Why it is correct)"
    }
  ]
}`;
  } else if (module === 'listening') {
    systemPrompt = `You are an expert IELTS test creator. Generate a unique IELTS Listening transcript (about 200 words simulating a conversation or monologue) and 3 related multiple-choice questions.
Use a random seed of ${seed} for novelty. ${avoidPrompt}

Return strictly JSON:
{
  "title": "String",
  "topic": "String",
  "transcript": "String (The text of the audio)",
  "questions": [
    {
      "id": 1,
      "type": "multiple-choice",
      "text": "String",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "String",
      "explanation": "String"
    }
  ]
}`;
  } else {
    throw new Error('Invalid module');
  }

  // Attempt generation with retry logic
  let attempts = 0;
  while (attempts < 3) {
    try {
      const responseText = await generateJsonContent(systemPrompt);
      if (!responseText) throw new Error("Empty response from AI");
      const parsed = JSON.parse(responseText.replace(/```json/g, '').replace(/```/g, '').trim());
      
      const contentHash = hashString(parsed.prompt || parsed.content || parsed.transcript);

      // Verify novelty check via hash
      const existing = await prisma.generatedTest.findFirst({
        where: { userId, module, contentHash }
      });

      if (existing) {
        attempts++;
        continue; // Try again
      }

      // Save valid unique test
      try {
        const testRecord = await prisma.generatedTest.create({
          data: {
            userId,
            module,
            topic: parsed.topic,
            difficulty: 'Medium',
            contentHash,
            testData: JSON.stringify(parsed)
          }
        });
        return { id: testRecord.id, testData: parsed };
      } catch (dbError) {
        // FK constraint or other DB error – just return without saving
        console.warn('Could not save to DB. Returning generated content in-memory.');
        return { id: 'gen-' + Date.now(), testData: parsed };
      }

    } catch (error: any) {
      console.error(`Generation attempt ${attempts} failed:`, error?.message || error);
      attempts++;
      
      // If we've exhausted our attempts or hit a persistent quota limit, use fallback mock
      if (attempts >= 3) {
        console.warn('API quota exhausted. Falling back to robust mock generator to ensure platform remains functional.');
        let fallbackData: any;
        
        if (module === 'writing') {
          fallbackData = {
            title: `Fallback ${subType} Topic`,
            prompt: `Many people believe that technology has made our lives more complex rather than simpler. To what extent do you agree or disagree? (Note: Generated via offline fallback due to API rate limit)`,
            topic: "Technology"
          };
        } else if (module === 'speaking') {
          fallbackData = {
            title: `Fallback Speaking ${subType}`,
            prompt: `Describe a piece of technology you use often.\nYou should say:\n- What it is\n- How often you use it\n- How it helps you\nAnd explain why it is important to you.\n(Note: Generated via offline fallback)`,
            topic: "Technology"
          };
        } else if (module === 'reading') {
          fallbackData = {
            title: "The Evolution of Technology (Fallback)",
            topic: "History",
            content: "Throughout history, technology has evolved rapidly. From the invention of the wheel to modern smartphones, human ingenuity has reshaped our environment. The industrial revolution marked a significant turning point, introducing mass production. Today, artificial intelligence represents the next frontier, though it comes with challenges such as API rate limits.\n\nDespite these hurdles, technology continues to progress at an unprecedented rate.",
            questions: [
              { id: 1, type: "multiple-choice", text: "What marked a significant turning point?", options: ["The wheel", "Smartphones", "The industrial revolution", "AI"], correctAnswer: "The industrial revolution", explanation: "The passage states the industrial revolution marked a significant turning point." },
              { id: 2, type: "multiple-choice", text: "What represents the next frontier?", options: ["The wheel", "Smartphones", "AI", "Mass production"], correctAnswer: "AI", explanation: "The passage states artificial intelligence represents the next frontier." }
            ]
          };
        } else {
          fallbackData = {
            title: "Library Conversation (Fallback)",
            topic: "Education",
            transcript: "Student: Excuse me, I'm looking for books on artificial intelligence.\nLibrarian: They are located in the science section on the third floor. However, due to high demand, many are currently checked out.\nStudent: Is there an online database I can use?\nLibrarian: Yes, you can access our digital library using your student ID.",
            questions: [
              { id: 1, type: "multiple-choice", text: "Where are the books located?", options: ["First floor", "Second floor", "Third floor", "Fourth floor"], correctAnswer: "Third floor", explanation: "The librarian says they are on the third floor." }
            ]
          };
        }
        
        // Try to save the fallback, but don't crash if user FK is invalid
        try {
          const testRecord = await prisma.generatedTest.create({
            data: {
              userId,
              module,
              topic: fallbackData.topic,
              difficulty: 'Medium',
              contentHash: hashString(JSON.stringify(fallbackData) + Date.now()),
              testData: JSON.stringify(fallbackData)
            }
          });
          return { id: testRecord.id, testData: fallbackData };
        } catch (dbError) {
          console.warn('Could not save fallback to DB (user may not exist). Returning in-memory.');
          return { id: 'fallback-' + Date.now(), testData: fallbackData };
        }
      }
    }
  }

  throw new Error('Failed to generate a unique test after 3 attempts.');
};
