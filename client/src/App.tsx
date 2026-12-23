import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { ScenarioDashboard } from './components/ScenarioDashboard';
import { SimulationView } from './components/SimulationView';
import { DistressModal } from './components/DistressModal';
import { FeedbackReportView } from './components/FeedbackReport';
import {
  fetchHealth,
  fetchScenarios,
  requestFeedbackReport,
  sendChatMessage,
} from './services/api';
import { detectDistressLocal } from './utils/distressClient';
import { useVoice } from './hooks/useVoice';
import {
  DEFAULT_EMOTIONS,
  type AppView,
  type ChatMessage,
  type DistressResult,
  type EmotionMeta,
  type EmotionalStateId,
  type FeedbackReport,
  type Scenario,
  type SimulationState,
} from './types';

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const FALLBACK_SCENARIO: Scenario = {
  id: 'margaret-shower',
  title: 'Helping Margaret Take a Shower',
  shortTitle: 'Morning Personal Care',
  status: 'active',
  difficulty: 'Foundational',
  estimatedMinutes: '5–10 min',
  resident: {
    name: 'Margaret',
    age: 82,
    avatar: '/images/margaret-portrait.png',
    label: 'AI-Generated Fictional Resident',
    personality: ['Independent', 'Sensitive', 'Occasionally stubborn'],
    memory: 'Mild memory difficulties — may repeat questions or forget earlier details.',
    currentSituation: 'Margaret has been avoiding her morning shower for the past two days.',
    initialEmotionalState: 'slightly_anxious',
    objective:
      'Help Margaret feel comfortable, safe, and respected while discussing personal hygiene — without pressuring or rushing her.',
  },
  description:
    'Margaret is an 82-year-old resident who has always valued looking after herself. Lately, she has been hesitant about taking a shower and seems slightly anxious when staff bring it up.',
  learningObjectives: [
    'Open with warmth, patience, and permission before discussing personal care.',
    'Listen closely to uncover Margaret’s underlying worries without assuming or dismissing them.',
    'Offer meaningful choices (timing, warmth, privacy, support) so she keeps her independence.',
    'Respond calmly to mild memory repetition without sounding frustrated.',
    'Respect her boundaries and right to decline care if she is not ready.',
  ],
  openingMessage: {
    id: 'margaret-opening',
    role: 'resident',
    content:
      "Oh... hello there, dear. Come on in, I suppose. I was just sitting here by the window for a little while. Is it nearly lunchtime already?",
    emotionalState: 'slightly_anxious',
    pauseNote: 'Margaret glances gently toward the window before turning to greet you.',
  },
  initialState: {
    emotionalState: 'slightly_anxious',
    trust: 38,
    revealedConcerns: [],
    rushStrikes: 0,
    memoryRepeatCount: 0,
    consentAsked: false,
    choicesOffered: 0,
    empathyMoments: 0,
    reassuranceMoments: 0,
    refusalRespected: false,
  },
};

export function App() {
  const [view, setView] = useState<AppView>('landing');
  const [aiMode, setAiMode] = useState<'gemini' | 'demo'>('demo');
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const [emotions, setEmotions] = useState<Record<EmotionalStateId, EmotionMeta>>(DEFAULT_EMOTIONS);
  const [scenario, setScenario] = useState<Scenario>(FALLBACK_SCENARIO);

  // Active simulation state (kept in-memory only unless explicitly saved)
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [simState, setSimState] = useState<SimulationState>(FALLBACK_SCENARIO.initialState);
  const [paceLabel, setPaceLabel] = useState('Taking Things Slowly');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Safety / distress escalation state
  const [activeDistress, setActiveDistress] = useState<DistressResult | null>(null);
  const [distressEvents, setDistressEvents] = useState(0);

  // Feedback report state
  const [feedbackReport, setFeedbackReport] = useState<FeedbackReport | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const sendHandlerRef = useRef<(text: string) => void>(() => {});
  const voice = useVoice({
    onFinalTranscript: (transcript) => sendHandlerRef.current(transcript),
  });

  // Load health & scenario metadata from backend
  useEffect(() => {
    fetchHealth()
      .then((h) => {
        setAiMode(h.mode);
        setPersistenceEnabled(h.persistenceEnabled);
        if (h.emotions) setEmotions(h.emotions);
      })
      .catch(() => {
        setAiMode('demo');
      });

    fetchScenarios()
      .then((data) => {
        if (data.scenarios?.length) {
          setScenario(data.scenarios[0]);
        }
        if (data.mode) setAiMode(data.mode);
      })
      .catch(() => {
        // Fallback scenario already loaded
      });
  }, []);

  // Session timer (pauses automatically during distress pause)
  useEffect(() => {
    if (view !== 'simulate' || Boolean(activeDistress)) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, activeDistress]);

  const startNewSession = useCallback(() => {
    voice.stopSpeaking();
    voice.stopListening();
    setChatError(null);
    setActiveDistress(null);
    setDistressEvents(0);
    setFeedbackReport(null);
    setElapsedSeconds(0);
    setSimState({ ...scenario.initialState });
    setPaceLabel('Taking Things Slowly');

    const opening: ChatMessage = {
      ...scenario.openingMessage,
      timestamp: formatTimeNow(),
    };
    setMessages([opening]);
    setView('simulate');

    // Gently greet aloud after a brief moment so it feels unhurried
    window.setTimeout(() => {
      voice.speak(opening.content);
    }, 350);
  }, [scenario, voice]);

  const handleEndSimulation = useCallback(async () => {
    voice.stopSpeaking();
    voice.stopListening();
    setActiveDistress(null);
    setLoadingFeedback(true);
    try {
      const { report } = await requestFeedbackReport({
        scenarioId: scenario.id,
        history: messages,
        state: simState,
        distressEvents,
      });
      setFeedbackReport(report);
      setView('feedback');
    } catch {
      setChatError('Could not reach the feedback service. Please ensure the backend server is running.');
    } finally {
      setLoadingFeedback(false);
    }
  }, [voice, scenario.id, messages, simState, distressEvents]);

  const handleSendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isGenerating || activeDistress) return;

      setChatError(null);

      // 1. Instant independent client-side safety check before contacting AI
      const localCheck = detectDistressLocal(trimmed);
      if (localCheck.detected) {
        voice.stopSpeaking();
        voice.stopListening();
        setDistressEvents((c) => c + 1);
        setActiveDistress(localCheck);
        return;
      }

      const studentMsg: ChatMessage = {
        id: `student-${Date.now()}`,
        role: 'student',
        content: trimmed,
        timestamp: formatTimeNow(),
      };

      const historyWithStudent = [...messages, studentMsg];
      setMessages(historyWithStudent);
      setIsGenerating(true);

      try {
        const res = await sendChatMessage({
          scenarioId: scenario.id,
          message: trimmed,
          history: messages,
          state: simState,
        });

        // 2. Authoritative server-side safety check
        if (res.distressDetected && res.distress) {
          voice.stopSpeaking();
          voice.stopListening();
          setMessages(messages); // Keep distress statement out of resident transcript
          setDistressEvents((c) => c + 1);
          setActiveDistress(res.distress);
          return;
        }

        // Gentle conversational pause for realism (brief & natural)
        const waitMs = Math.min(Math.max(res.pauseMs ?? 1100, 650), 1600);
        await new Promise((resolve) => window.setTimeout(resolve, waitMs));

        if (res.reply && res.state) {
          const residentMsg: ChatMessage = {
            id: `resident-${Date.now()}`,
            role: 'resident',
            content: res.reply,
            timestamp: formatTimeNow(),
            emotionalState: res.emotionalState,
            pauseNote: res.pauseNote,
            repeatedQuestion: res.repeatedQuestion,
            communicationSignals: res.communicationSignals,
          };
          setMessages([...historyWithStudent, residentMsg]);
          setSimState(res.state);
          if (res.paceLabel) setPaceLabel(res.paceLabel);
          if (res.mode) setAiMode(res.mode);
          voice.speak(res.reply);
        }
      } catch (err) {
        setChatError(
          err instanceof Error
            ? err.message
            : 'Margaret could not respond right now. Please check the server connection.'
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [isGenerating, activeDistress, messages, scenario.id, simState, voice]
  );

  sendHandlerRef.current = handleSendMessage;

  const handleNavigate = (target: AppView, sectionId?: string) => {
    voice.stopSpeaking();
    voice.stopListening();
    setView(target);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const emotionMeta =
    emotions[simState.emotionalState] || DEFAULT_EMOTIONS.slightly_anxious;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        view={view}
        onNavigate={handleNavigate}
        onStartSimulation={() => handleNavigate('dashboard')}
        aiMode={aiMode}
      />

      <main className="flex-1">
        {loadingFeedback && (
          <div className="flex flex-col items-center justify-center py-28 gap-3 text-center px-4">
            <Loader2 className="w-8 h-8 animate-spin text-[#6F8F7D]" />
            <p className="font-display text-2xl text-[#2B2D2F]">
              Preparing your reflection…
            </p>
            <p className="text-sm text-[#6B6E73]">
              Reviewing empathy, patience, listening, and respect for consent.
            </p>
          </div>
        )}

        {!loadingFeedback && view === 'landing' && (
          <LandingPage
            onStartSimulation={() => handleNavigate('dashboard')}
            onExploreHowItWorks={() => handleNavigate('landing', 'how-it-works')}
          />
        )}

        {!loadingFeedback && view === 'dashboard' && (
          <ScenarioDashboard
            scenario={scenario}
            aiMode={aiMode}
            onStartConversation={startNewSession}
            onBackHome={() => handleNavigate('landing')}
          />
        )}

        {!loadingFeedback && view === 'simulate' && (
          <SimulationView
            scenario={scenario}
            messages={messages}
            simState={simState}
            emotionMeta={emotionMeta}
            paceLabel={paceLabel}
            elapsedSeconds={elapsedSeconds}
            aiMode={aiMode}
            isGenerating={isGenerating}
            isPaused={Boolean(activeDistress)}
            error={chatError}
            onClearError={() => setChatError(null)}
            onSendMessage={handleSendMessage}
            onEndSimulation={handleEndSimulation}
            onBackToDashboard={() => handleNavigate('dashboard')}
            voice={voice}
          />
        )}

        {!loadingFeedback && view === 'feedback' && feedbackReport && (
          <FeedbackReportView
            report={feedbackReport}
            scenarioId={scenario.id}
            durationSeconds={elapsedSeconds}
            persistenceEnabled={persistenceEnabled}
            onPracticeAgain={startNewSession}
            onBackDashboard={() => handleNavigate('dashboard')}
          />
        )}
      </main>

      <DistressModal
        distress={activeDistress}
        onResume={() => setActiveDistress(null)}
        onEndSession={handleEndSimulation}
      />
    </div>
  );
}

export default App;
