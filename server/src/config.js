import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, then allow root .env fallback without overriding
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
const mongodbUri = (process.env.MONGODB_URI || '').trim();

export const config = {
  port: Number(process.env.PORT) || 5000,
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').trim(),
  geminiApiKey,
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  mongodbUri,
  isGeminiConfigured: Boolean(geminiApiKey),
  isMongoConfigured: Boolean(mongodbUri),
  nodeEnv: process.env.NODE_ENV || 'development',
};
