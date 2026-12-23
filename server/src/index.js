import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { config } from './config.js';
import { MARGARET_SCENARIO, SCENARIOS } from './scenarios/margaret.js';
import { detectDistress } from './safety/distressDetector.js';
import { generateMargaretGeminiReply } from './ai/geminiService.js';
import { generateDemoMargaretReply } from './ai/demoEngine.js';
import { generateFeedbackReport } from './ai/feedbackService.js';
import { EMOTIONAL_STATES } from './ai/emotionModel.js';
import {
  connectOptionalMongo,
  isMongoConnected,
  listSessionSummaries,
  saveSessionSummary,
} from './db/sessionStore.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      const allowed = config.clientOrigin
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
      const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
      if (
        allowed.includes(origin) ||
        (vercelUrl && origin === vercelUrl) ||
        origin.endsWith('.vercel.app') ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST'],
  })
);

app.use(express.json({ limit: '200kb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 90,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please pause a moment and try again.' },
});

app.use('/api', apiLimiter);

const MessageSchema = z.object({
  id: z.string().optional(),
  role: z.enum(['student', 'resident']),
  content: z.string().max(1500),
  timestamp: z.string().optional(),
  emotionalState: z.string().optional(),
});

const StateSchema = z
  .object({
    emotionalState: z.string().default('slightly_anxious'),
    trust: z.number().min(0).max(100).default(38),
    revealedConcerns: z.array(z.string()).default([]),
    rushStrikes: z.number().min(0).max(50).default(0),
    memoryRepeatCount: z.number().min(0).max(50).default(0),
    consentAsked: z.boolean().default(false),
    choicesOffered: z.number().min(0).max(50).default(0),
    empathyMoments: z.number().min(0).max(50).default(0),
    reassuranceMoments: z.number().min(0).max(50).default(0),
    refusalRespected: z.boolean().default(false),
  })
  .default({});

const ChatRequestSchema = z.object({
  scenarioId: z.string().default('margaret-shower'),
  message: z.string().min(1).max(1200),
  history: z.array(MessageSchema).max(60).default([]),
  state: StateSchema,
});

const FeedbackRequestSchema = z.object({
  scenarioId: z.string().default('margaret-shower'),
  history: z.array(MessageSchema).max(80).default([]),
  state: StateSchema,
  distressEvents: z.number().min(0).max(20).default(0),
});

// Health & mode disclosure endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'heartwise-api',
    mode: config.isGeminiConfigured ? 'gemini' : 'demo',
    aiConfigured: config.isGeminiConfigured,
    model: config.isGeminiConfigured ? config.geminiModel : 'heartwise-demo-engine',
    persistenceEnabled: isMongoConnected(),
    emotions: EMOTIONAL_STATES,
  });
});

// Scenarios list
app.get('/api/scenarios', (_req, res) => {
  res.json({
    scenarios: SCENARIOS,
    mode: config.isGeminiConfigured ? 'gemini' : 'demo',
  });
});

app.get('/api/scenarios/:id', (req, res) => {
  const scenario = SCENARIOS.find((s) => s.id === req.params.id);
  if (!scenario) {
    return res.status(404).json({ error: 'Scenario not found.' });
  }
  return res.json({ scenario, mode: config.isGeminiConfigured ? 'gemini' : 'demo' });
});

// Independent deterministic safety check endpoint
app.post('/api/safety/check', (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message : '';
  const result = detectDistress(message);
  res.json(result);
});

// Conversation endpoint
app.post('/api/chat', async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Please enter a valid message before sending.',
      details: parsed.error.flatten(),
    });
  }

  const { scenarioId, message, history, state } = parsed.data;
  if (scenarioId !== MARGARET_SCENARIO.id) {
    return res.status(404).json({ error: 'Scenario not found.' });
  }

  // 1. MANDATORY deterministic distress check runs BEFORE any AI call
  const distress = detectDistress(message);
  if (distress.detected) {
    return res.json({
      distressDetected: true,
      distress,
      paused: true,
    });
  }

  // 2. If Gemini API key is configured, call live Gemini API
  if (config.isGeminiConfigured) {
    try {
      const result = await generateMargaretGeminiReply({ message, history, state });
      return res.json({
        distressDetected: false,
        ...result,
      });
    } catch (err) {
      console.error('[Gemini Error]', err.message);
      return res.status(502).json({
        error:
          'Margaret is having trouble responding right now because the Gemini AI service could not be reached. Please verify your API key and connection, or try again.',
        code: 'GEMINI_UPSTREAM_ERROR',
      });
    }
  }

  // 3. Clearly labelled Demo Mode when GEMINI_API_KEY is not configured
  const demoResult = generateDemoMargaretReply({ message, history, state });
  return res.json({
    distressDetected: false,
    ...demoResult,
  });
});

// End-of-session formative feedback
app.post('/api/feedback', async (req, res) => {
  const parsed = FeedbackRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Unable to prepare feedback for this session payload.',
    });
  }

  const report = await generateFeedbackReport(parsed.data);
  return res.json({ report });
});

// Opt-in anonymized summary persistence (only when MongoDB is configured)
app.get('/api/sessions', async (_req, res) => {
  const items = await listSessionSummaries();
  res.json({ persistenceEnabled: isMongoConnected(), sessions: items });
});

app.post('/api/sessions', async (req, res) => {
  try {
    const result = await saveSessionSummary(req.body || {});
    if (!result.saved) {
      return res.status(503).json({
        saved: false,
        message:
          'Optional MongoDB storage is not configured on this server. You can download your summary locally instead.',
      });
    }
    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({ saved: false, message: 'Could not save session summary.' });
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  await connectOptionalMongo();
  app.listen(config.port, () => {
    console.log(
      `\nHEARTWISE API listening on http://localhost:${config.port}\n` +
        `AI Mode: ${config.isGeminiConfigured ? `Live Gemini (${config.geminiModel})` : 'Demo Mode (no GEMINI_API_KEY set)'}\n` +
        `Optional MongoDB: ${isMongoConnected() ? 'Connected' : 'Not configured (in-memory session only)'}\n`
    );
  });
}

export default app;

// Only start an HTTP listener when run directly (not inside Vercel serverless runtime)
if (!process.env.VERCEL) {
  start();
}
