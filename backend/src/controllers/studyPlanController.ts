import { Request, Response } from 'express';
import prisma from '../prismaClient';
import { generateJsonContent } from '../services/aiService';

export const generateStudyPlan = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { targetBand, examDate, weakAreas } = req.body;

    if (!targetBand || !examDate) {
      return res.status(400).json({ error: 'Target band and exam date are required' });
    }

    const systemPrompt = `You are an expert IELTS study planner. Create a personalized study plan for a student.
Target Band: ${targetBand}
Exam Date: ${examDate}
Weak Areas: ${weakAreas || 'None specified'}

Provide your response in strict JSON format with the following structure:
{
  "title": "String (e.g., 4-Week Intensive Plan)",
  "overview": "String",
  "weeklyGoals": [
    {
      "week": "Number or String (e.g., Week 1)",
      "focus": "String",
      "tasks": [
        "String (e.g., Write 2 Task 2 essays)",
        "String"
      ]
    }
  ],
  "dailyRoutine": [
    "String (e.g., 30 mins listening to podcasts)",
    "String"
  ]
}`;

    let planData;
    try {
      const aiResultString = await generateJsonContent(systemPrompt);
      if (!aiResultString) throw new Error("Empty response from AI");
      planData = JSON.parse(aiResultString.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e: any) {
      console.error("AI Evaluation failed, using fallback:", e?.message);
      planData = {
        title: "Standard Intensive Plan (Fallback)",
        overview: "A balanced study plan to achieve your target band. (Generated offline due to AI rate limits.)",
        weeklyGoals: [
          {
            week: "Week 1",
            focus: "General Familiarization & Assessment",
            tasks: ["Complete a full mock test", "Identify weak areas", "Review vocabulary lists"]
          },
          {
            week: "Week 2",
            focus: "Targeted Practice",
            tasks: ["Write 3 Task 2 essays", "Practice Speaking Part 2", "Do 2 Reading tests"]
          }
        ],
        dailyRoutine: [
          "30 mins listening to English podcasts or news",
          "15 mins reading academic articles",
          "15 mins vocabulary review"
        ]
      };
    }

    const studyPlan = await prisma.studyPlan.create({
      data: {
        userId,
        planData: JSON.stringify(planData)
      }
    });

    res.status(201).json({ studyPlan: { ...studyPlan, planData } });
  } catch (error) {
    console.error('Generate study plan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getStudyPlan = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const studyPlan = await prisma.studyPlan.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    
    if (!studyPlan) {
      return res.status(404).json({ error: 'No study plan found' });
    }
    
    res.json({ studyPlan: { ...studyPlan, planData: JSON.parse(studyPlan.planData) } });
  } catch (error) {
    console.error('Get study plan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
