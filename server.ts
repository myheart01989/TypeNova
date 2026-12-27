import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/coach/status', (_req, res) => {
    const ai = getAiClient();
    res.json({ available: Boolean(ai) });
  });

  app.post('/api/coach', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_UNAVAILABLE',
        message: 'The optional AI coach is not configured right now. All core TypeNova lessons, tests, games, and progress tools work completely free offline.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const stats = body.stats && typeof body.stats === 'object' ? body.stats : null;

    if (!question || question.length > 800) {
      res.status(400).json({
        error: 'INVALID_QUESTION',
        message: 'Please enter a concise typing question (up to 800 characters).',
      });
      return;
    }

    const safeStats = stats
      ? {
          avgWpm: Number.isFinite(Number(stats.avgWpm)) ? Math.round(Number(stats.avgWpm)) : 0,
          bestWpm: Number.isFinite(Number(stats.bestWpm)) ? Math.round(Number(stats.bestWpm)) : 0,
          avgAccuracy: Number.isFinite(Number(stats.avgAccuracy)) ? Math.round(Number(stats.avgAccuracy) * 10) / 10 : 0,
          completedLessons: Number.isFinite(Number(stats.completedLessons)) ? Math.round(Number(stats.completedLessons)) : 0,
          totalTests: Number.isFinite(Number(stats.totalTests)) ? Math.round(Number(stats.totalTests)) : 0,
          streak: Number.isFinite(Number(stats.streak)) ? Math.round(Number(stats.streak)) : 0,
          weakKeys: Array.isArray(stats.weakKeys)
            ? stats.weakKeys
                .filter((k: unknown) => typeof k === 'string' && k.length <= 8)
                .slice(0, 8)
            : [],
        }
      : null;

    const systemInstruction = [
      'You are a friendly, encouraging, practical typing instructor inside TypeNova.',
      'Explain concepts in simple, plain English that even a complete beginner or child can understand.',
      'Always emphasize accuracy and proper finger placement before raw speed.',
      'Keep answers concise and well-structured using short paragraphs or simple numbered steps (no markdown headers like ###, minimal formatting).',
      'If the user asks for a custom typing exercise, include one short plain-text practice drill wrapped clearly after a line saying "Practice Drill:".',
    ].join(' ');

    const contextText = safeStats
      ? `Learner stats: Average WPM ${safeStats.avgWpm}, Best WPM ${safeStats.bestWpm}, Average Accuracy ${safeStats.avgAccuracy}%, Completed Lessons ${safeStats.completedLessons}, Total Tests ${safeStats.totalTests}, Daily Streak ${safeStats.streak} days, Challenging Keys: ${safeStats.weakKeys.length > 0 ? safeStats.weakKeys.join(', ') : 'None identified yet'}.`
      : 'Learner stats: Brand new learner with no recorded sessions yet.';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `${contextText}\n\nLearner question: ${question}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'EMPTY_RESPONSE',
          message: 'The coach returned an empty response. Please try asking in a slightly different way.',
        });
        return;
      }

      res.json({ reply });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'RATE_LIMITED',
          message: 'The AI coach is temporarily busy. Please wait a moment and try again.',
        });
        return;
      }
      if (errMsg.includes('403') || errMsg.includes('401') || errMsg.includes('API_KEY_INVALID')) {
        res.status(503).json({
          error: 'AI_UNAVAILABLE',
          message: 'The optional AI coach is unavailable with the current configuration. All typing practice features continue to work normally.',
        });
        return;
      }
      console.error('Coach API error:', errMsg);
      res.status(502).json({
        error: 'COACH_FAILED',
        message: 'Could not reach the AI coach right now. Please try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.use((req, res, next) => {
        if (req.method === 'GET' && !req.path.startsWith('/api/')) {
          res.sendFile(path.join(distPath, 'index.html'));
          return;
        }
        next();
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TypeNova server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
