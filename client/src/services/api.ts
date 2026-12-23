import type {
  ChatMessage,
  DistressResult,
  EmotionalStateId,
  FeedbackReport,
  HealthInfo,
  Scenario,
  SimulationState,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export function fetchHealth(): Promise<HealthInfo> {
  return requestJson<HealthInfo>('/health');
}

export function fetchScenarios(): Promise<{ scenarios: Scenario[]; mode: 'gemini' | 'demo' }> {
  return requestJson('/scenarios');
}

export interface ChatResponsePayload {
  distressDetected: boolean;
  distress?: DistressResult;
  paused?: boolean;
  reply?: string;
  emotionalState?: EmotionalStateId;
  paceLabel?: string;
  pauseMs?: number;
  pauseNote?: string;
  repeatedQuestion?: boolean;
  communicationSignals?: {
    positive: string[];
    negative: string[];
  };
  state?: SimulationState;
  mode?: 'gemini' | 'demo';
  model?: string;
}

export function sendChatMessage(params: {
  scenarioId: string;
  message: string;
  history: ChatMessage[];
  state: SimulationState;
}): Promise<ChatResponsePayload> {
  return requestJson<ChatResponsePayload>('/chat', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function requestFeedbackReport(params: {
  scenarioId: string;
  history: ChatMessage[];
  state: SimulationState;
  distressEvents: number;
}): Promise<{ report: FeedbackReport }> {
  return requestJson<{ report: FeedbackReport }>('/feedback', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export function saveSessionSummary(payload: {
  scenarioId: string;
  overallScore: number;
  headline: string;
  categories: { key: string; label: string; score: number }[];
  endingEmotionalState: string;
  turnCount: number;
  durationSeconds: number;
  mode: string;
}): Promise<{ saved: boolean; id?: string; message?: string }> {
  return requestJson('/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
