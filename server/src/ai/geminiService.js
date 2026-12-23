import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { MARGARET_SYSTEM_PROMPT } from '../scenarios/margaret.js';
import { clampTrust, derivePaceLabel, estimatePauseMs, normalizeEmotion } from './emotionModel.js';

let client = null;

function getClient() {
  if (!config.isGeminiConfigured) return null;
  if (!client) {
    client = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return client;
}

function safeJsonParse(text) {
  if (!text) return null;
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function generateMargaretGeminiReply({ message, history, state }) {
  const ai = getClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const transcriptText = (history || [])
    .slice(-16)
    .map((m) => `${m.role === 'resident' ? 'Margaret' : 'Student'}: ${m.content}`)
    .join('\n');

  const turnNumber = Math.floor((history || []).filter((m) => m.role === 'student').length) + 1;

  const userPrompt = `CURRENT SESSION CONTEXT:
- Turn number: ${turnNumber}
- Margaret's current emotional state: ${state.emotionalState}
- Current trust level (0-100): ${state.trust}
- Concerns already shared with the student: ${(state.revealedConcerns || []).join(', ') || 'none yet'}
- Times the student rushed/pressured Margaret so far: ${state.rushStrikes || 0}
- Times Margaret already repeated a question: ${state.memoryRepeatCount || 0}

CONVERSATION SO FAR:
${transcriptText || '(Session just began.)'}

LATEST STUDENT MESSAGE:
"${message}"

Respond as Margaret in valid JSON only following the exact schema in your instructions. Remember: if this is turn 3 or 4 and memoryRepeatCount is 0, you may gently repeat a small question naturally if it fits the moment.`;

  const response = await ai.models.generateContent({
    model: config.geminiModel,
    contents: userPrompt,
    config: {
      systemInstruction: MARGARET_SYSTEM_PROMPT,
      temperature: 0.78,
      topP: 0.9,
      maxOutputTokens: 450,
      responseMimeType: 'application/json',
    },
  });

  const rawText =
    typeof response.text === 'function' ? response.text() : response.text || '';
  const parsed = safeJsonParse(rawText);

  if (!parsed || typeof parsed.reply !== 'string' || !parsed.reply.trim()) {
    throw new Error('Gemini returned an unexpected response format.');
  }

  const emotionalState = normalizeEmotion(parsed.emotionalState || state.emotionalState);
  const rawDelta = Number(parsed.trustDelta);
  const trustDelta = Number.isFinite(rawDelta) ? Math.max(-22, Math.min(16, Math.round(rawDelta))) : 0;
  const nextTrust = clampTrust((state.trust ?? 38) + trustDelta);

  const posSignals = Array.isArray(parsed.communicationSignals?.positive)
    ? parsed.communicationSignals.positive.map(String)
    : [];
  const negSignals = Array.isArray(parsed.communicationSignals?.negative)
    ? parsed.communicationSignals.negative.map(String)
    : [];

  const revealedConcerns = new Set(state.revealedConcerns || []);
  if (
    parsed.newlyRevealedConcern &&
    ['slipping', 'cold', 'privacy', 'independence'].includes(parsed.newlyRevealedConcern)
  ) {
    revealedConcerns.add(parsed.newlyRevealedConcern);
  }

  const rushHit = negSignals.some((s) =>
    ['rushing', 'ordering', 'forceful', 'threatening', 'ignoring_refusal'].includes(s)
  );
  const nextRushStrikes = rushHit ? (state.rushStrikes || 0) + 1 : Math.max(0, (state.rushStrikes || 0) - 0);

  const nextState = {
    emotionalState,
    trust: nextTrust,
    revealedConcerns: Array.from(revealedConcerns),
    rushStrikes: nextRushStrikes,
    memoryRepeatCount: (state.memoryRepeatCount || 0) + (parsed.repeatedQuestion ? 1 : 0),
    consentAsked: Boolean(state.consentAsked || posSignals.includes('permission')),
    choicesOffered: (state.choicesOffered || 0) + (posSignals.includes('choice') ? 1 : 0),
    empathyMoments: (state.empathyMoments || 0) + (posSignals.includes('empathy') ? 1 : 0),
    reassuranceMoments:
      (state.reassuranceMoments || 0) +
      (posSignals.includes('reassurance') || posSignals.includes('safety_address') ? 1 : 0),
    refusalRespected: Boolean(state.refusalRespected || parsed.refusalRespected),
  };

  const reply = parsed.reply.trim();

  return {
    reply,
    emotionalState,
    paceLabel: derivePaceLabel(nextTrust, nextRushStrikes),
    pauseMs: estimatePauseMs(reply, emotionalState),
    pauseNote:
      typeof parsed.pauseNote === 'string' && parsed.pauseNote.trim()
        ? parsed.pauseNote.trim()
        : 'Margaret pauses thoughtfully before replying.',
    communicationSignals: {
      positive: posSignals,
      negative: negSignals,
    },
    state: nextState,
    repeatedQuestion: Boolean(parsed.repeatedQuestion),
    mode: 'gemini',
    model: config.geminiModel,
  };
}
