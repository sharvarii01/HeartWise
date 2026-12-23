import mongoose from 'mongoose';
import { config } from '../config.js';

let connected = false;

const SavedSessionSchema = new mongoose.Schema(
  {
    scenarioId: { type: String, required: true },
    overallScore: { type: Number, required: true },
    headline: { type: String, default: '' },
    categories: [
      {
        key: String,
        label: String,
        score: Number,
      },
    ],
    endingEmotionalState: { type: String, default: 'slightly_anxious' },
    turnCount: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    mode: { type: String, default: 'demo' },
    // Intentionally NO raw audio, NO personal student identifiers, NO full transcript by default
  },
  { timestamps: true }
);

const SavedSession =
  mongoose.models.SavedSession || mongoose.model('SavedSession', SavedSessionSchema);

export async function connectOptionalMongo() {
  if (!config.isMongoConfigured) return false;
  if (connected || mongoose.connection.readyState === 1) {
    connected = true;
    return true;
  }
  try {
    await mongoose.connect(config.mongodbUri, { serverSelectionTimeoutMS: 4000 });
    connected = true;
    console.log('[DB] Optional MongoDB connected for opt-in session summaries.');
    return true;
  } catch (err) {
    connected = false;
    console.warn('[DB] MongoDB unavailable; continuing in-memory:', err.message);
    return false;
  }
}

export function isMongoConnected() {
  return connected;
}

export async function saveSessionSummary(payload) {
  if (!connected) {
    return { saved: false, reason: 'database_not_configured' };
  }
  const doc = await SavedSession.create({
    scenarioId: payload.scenarioId || 'margaret-shower',
    overallScore: Number(payload.overallScore) || 0,
    headline: String(payload.headline || '').slice(0, 120),
    categories: Array.isArray(payload.categories)
      ? payload.categories.slice(0, 6).map((c) => ({
          key: String(c.key || ''),
          label: String(c.label || ''),
          score: Number(c.score) || 0,
        }))
      : [],
    endingEmotionalState: String(payload.endingEmotionalState || 'slightly_anxious'),
    turnCount: Number(payload.turnCount) || 0,
    durationSeconds: Number(payload.durationSeconds) || 0,
    mode: String(payload.mode || 'demo'),
  });
  return { saved: true, id: String(doc._id), createdAt: doc.createdAt };
}

export async function listSessionSummaries() {
  if (!connected) return [];
  return SavedSession.find().sort({ createdAt: -1 }).limit(20).lean();
}
