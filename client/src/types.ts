export type EmotionalStateId =
  | 'comfortable'
  | 'reassured'
  | 'slightly_anxious'
  | 'hesitant'
  | 'worried'
  | 'irritated'
  | 'defensive'
  | 'withdrawn';

export interface EmotionMeta {
  id: EmotionalStateId;
  label: string;
  tone: string;
  summary: string;
  ringColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface ChatMessage {
  id: string;
  role: 'student' | 'resident';
  content: string;
  timestamp: string;
  emotionalState?: EmotionalStateId;
  pauseNote?: string;
  repeatedQuestion?: boolean;
  communicationSignals?: {
    positive: string[];
    negative: string[];
  };
}

export interface SimulationState {
  emotionalState: EmotionalStateId;
  trust: number;
  revealedConcerns: string[];
  rushStrikes: number;
  memoryRepeatCount: number;
  consentAsked: boolean;
  choicesOffered: number;
  empathyMoments: number;
  reassuranceMoments: number;
  refusalRespected: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  shortTitle: string;
  status: 'active' | 'coming_soon';
  difficulty: string;
  estimatedMinutes: string;
  resident: {
    name: string;
    age: number;
    avatar: string;
    label: string;
    personality: string[];
    memory: string;
    currentSituation: string;
    initialEmotionalState: EmotionalStateId;
    objective: string;
  };
  description: string;
  learningObjectives: string[];
  openingMessage: {
    id: string;
    role: 'resident';
    content: string;
    emotionalState: EmotionalStateId;
    pauseNote: string;
  };
  initialState: SimulationState;
}

export interface DistressResult {
  detected: boolean;
  severity: 'none' | 'support' | 'urgent';
  category: string | null;
  matchedPhrase: string | null;
  supportMessage: string | null;
  guidance: string[];
  escalateToUrgentSupport: boolean;
}

export interface HealthInfo {
  status: string;
  service: string;
  mode: 'gemini' | 'demo';
  aiConfigured: boolean;
  model: string;
  persistenceEnabled: boolean;
  emotions: Record<EmotionalStateId, EmotionMeta>;
}

export interface FeedbackCategory {
  key: string;
  label: string;
  score: number;
  descriptor: string;
  insight: string;
}

export interface FeedbackExample {
  quote: string;
  note: string;
  suggestion?: string;
}

export interface FeedbackReport {
  overallScore: number;
  headline: string;
  summary: string;
  categories: FeedbackCategory[];
  didWell: string[];
  areasToImprove: string[];
  positiveExamples: FeedbackExample[];
  improvementExamples: FeedbackExample[];
  suggestions: string[];
  finalMessage: string;
  endingEmotionalState: EmotionalStateId;
  revealedConcerns: string[];
  turnCount: number;
  distressPauseCount: number;
  distressNote: string | null;
  mode: string;
  model?: string;
  fallbackNotice?: string;
  disclaimer: string;
}

export type AppView = 'landing' | 'dashboard' | 'simulate' | 'feedback';

export const DEFAULT_EMOTIONS: Record<EmotionalStateId, EmotionMeta> = {
  comfortable: {
    id: 'comfortable',
    label: 'Comfortable',
    tone: 'calm',
    summary: 'Margaret feels at ease and willing to share her thoughts with you.',
    ringColor: '#6F8F7D',
    badgeBg: '#E7EFEA',
    badgeText: '#2F4E3D',
  },
  reassured: {
    id: 'reassured',
    label: 'Reassured',
    tone: 'warm',
    summary: 'She feels heard and trusts that you will respect her pace and comfort.',
    ringColor: '#5B8A72',
    badgeBg: '#DFEDE5',
    badgeText: '#264636',
  },
  slightly_anxious: {
    id: 'slightly_anxious',
    label: 'Slightly Anxious',
    tone: 'gentle',
    summary: 'She seems a little uneasy and prefers unhurried, reassuring conversation.',
    ringColor: '#8D84A8',
    badgeBg: '#EFEBF5',
    badgeText: '#4B4363',
  },
  hesitant: {
    id: 'hesitant',
    label: 'Hesitant',
    tone: 'cautious',
    summary: 'She is still deciding whether she feels safe talking about personal care.',
    ringColor: '#9A8C78',
    badgeBg: '#F2ECE3',
    badgeText: '#574B3B',
  },
  worried: {
    id: 'worried',
    label: 'Worried',
    tone: 'concerned',
    summary: 'Something about the shower is troubling her—listening gently can help her open up.',
    ringColor: '#B58B59',
    badgeBg: '#F9F0E3',
    badgeText: '#6A4D27',
  },
  irritated: {
    id: 'irritated',
    label: 'Irritated',
    tone: 'tense',
    summary: 'She feels pressured or brushed aside. Slowing down and apologizing may help.',
    ringColor: '#B87A62',
    badgeBg: '#F7EAE4',
    badgeText: '#6E3C2A',
  },
  defensive: {
    id: 'defensive',
    label: 'Defensive',
    tone: 'guarded',
    summary: 'She is protecting her independence after feeling rushed or spoken to harshly.',
    ringColor: '#AE685B',
    badgeBg: '#F5E4E0',
    badgeText: '#692E24',
  },
  withdrawn: {
    id: 'withdrawn',
    label: 'Withdrawn',
    tone: 'closed',
    summary: 'She has stepped back from the conversation. Respecting her space is essential.',
    ringColor: '#7E7D86',
    badgeBg: '#ECEBEF',
    badgeText: '#43424A',
  },
};
