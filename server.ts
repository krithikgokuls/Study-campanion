import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI lazily to prevent startup crashes if GEMINI_API_KEY is not defined
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please set it in AI Studio Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ------------------ API Endpoints ------------------

// 1. Proactive Smart Task & Study Recommendations
app.post('/api/recommendations', async (req: Request, res: Response) => {
  try {
    const { tasks, decks, notes, sessions } = req.body;
    const ai = getAiClient();

    const systemPrompt = `You are a proactive, elite study and productivity assistant.
Your goal is to help users manage their workload, prioritize tasks, review flashcards, take study breaks, and stay on track with their academic and professional goals.

Analyze the user's data:
- Tasks: ${JSON.stringify(tasks || [])}
- Flashcard Decks: ${JSON.stringify((decks || []).map((d: any) => ({ id: d.id, name: d.name, cardCount: d.cards?.length })))}
- Notes: ${JSON.stringify((notes || []).map((n: any) => ({ id: n.id, title: n.title, updatedAt: n.updatedAt })))}
- Completed Study Sessions: ${JSON.stringify(sessions || [])}

Recommend 3 to 4 concrete, actionable, personalized, and highly motivating suggestions.
Create a balance between:
1. Urgent tasks with looming deadlines.
2. Under-reviewed flashcards or decks.
3. Relevant study notes that could be turned into flashcards or expanded.
4. Timely study breaks if the user has been study-logging heavy Pomodoro sessions recently.
5. Organization advice (e.g., breaking large complex tasks into smaller chunks).

Be extremely encouraging, specific to the user's topic names and task titles, and realistic. Set appropriate priorities: 'urgent' for items with close deadlines, 'high' for high priority or neglected studies, and 'normal' for general reminders.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Generate study recommendations based on my profile data.',
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Short catchy recommendation headline' },
              reason: { type: Type.STRING, description: 'Why this suggestion is being made, referencing specific user tasks, note titles, or past session streaks' },
              priority: { type: Type.STRING, description: 'Priority tier of this action. Must be exactly one of: urgent, high, normal' },
              suggestedAction: { type: Type.STRING, description: 'Clear, actionable instruction of what to do right now' },
              actionType: { type: Type.STRING, description: 'Type of productivity action. Must be exactly one of: study, review, break, organization' },
              targetId: { type: Type.STRING, description: 'Optional. The ID of the related task, deck, or note if applicable' }
            },
            required: ['title', 'reason', 'priority', 'suggestedAction', 'actionType']
          }
        }
      }
    });

    const text = response.text || '[]';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error('Error generating recommendations:', error);
    res.status(500).json({ error: error.message || 'Failed to generate recommendations.' });
  }
});

// 2. AI Task Prioritization & Urgency Scoring
app.post('/api/prioritize-tasks', async (req: Request, res: Response) => {
  try {
    const { tasks } = req.body;
    if (!tasks || tasks.length === 0) {
      return res.json([]);
    }

    const ai = getAiClient();

    const systemPrompt = `You are a mathematical study prioritizer. Your job is to calculate an analytical priority score (0 to 100) for each study task based on:
1. Due dates / deadlines (sooner deadlines increase score exponentially).
2. Priority tier specified by the user (high, medium, low).
3. Complexity or estimated completion time.

Examine these tasks:
${JSON.stringify(tasks)}

For each task, return an object containing:
- taskId: matching the input task's id.
- priorityScore: integer from 0 to 100.
- reasoning: a supportive, clever sentence explaining why this task is ranked at this level and a recommended strategy.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Prioritize my study tasks analytically.',
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              taskId: { type: Type.STRING, description: 'The exact ID of the task evaluated' },
              priorityScore: { type: Type.INTEGER, description: 'An urgency score from 0 (low risk) to 100 (critical deadline risk)' },
              reasoning: { type: Type.STRING, description: 'Empathetic feedback explaining the ranking and micro-step recommendation' }
            },
            required: ['taskId', 'priorityScore', 'reasoning']
          }
        }
      }
    });

    const text = response.text || '[]';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error('Error prioritizing tasks:', error);
    res.status(500).json({ error: error.message || 'Failed to prioritize tasks.' });
  }
});

// 3. AI Flashcard Generator
app.post('/api/generate-flashcards', async (req: Request, res: Response) => {
  try {
    const { topic, noteContent, count = 5 } = req.body;
    if (!topic && !noteContent) {
      return res.status(400).json({ error: 'Please provide either a study topic or note content to extract flashcards.' });
    }

    const ai = getAiClient();

    const sourceMaterial = noteContent 
      ? `Extracted Note Content:\n"""\n${noteContent}\n"""` 
      : `Study Topic: "${topic}"`;

    const systemPrompt = `You are an expert academic educator. Generate a high-yield study flashcard deck from the following material.
Each flashcard must contain:
- question: a direct, challenging conceptual question.
- answer: a clear, concise, easy-to-remember explanations or bulleted takeaways.

Generate exactly ${count} flashcards.

Source material:
${sourceMaterial}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Generate a flashcard deck based on the study materials.',
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: 'A precise study question' },
              answer: { type: Type.STRING, description: 'Concise, informative, and clear answer' }
            },
            required: ['question', 'answer']
          }
        }
      }
    });

    const text = response.text || '[]';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error('Error generating flashcards:', error);
    res.status(500).json({ error: error.message || 'Failed to generate flashcards.' });
  }
});

// ------------------ Vite Dev / Production Routing ------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development server middleware loaded.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production build from dist/.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
