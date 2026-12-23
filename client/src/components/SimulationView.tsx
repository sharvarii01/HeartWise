import { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import { ResidentPanel } from './ResidentPanel';
import { ConversationPanel } from './ConversationPanel';
import type { ChatMessage, EmotionMeta, Scenario, SimulationState } from '../types';

export function SimulationView({
  scenario,
  messages,
  simState,
  emotionMeta,
  paceLabel,
  elapsedSeconds,
  aiMode,
  isGenerating,
  isPaused,
  error,
  onClearError,
  onSendMessage,
  onEndSimulation,
  onBackToDashboard,
  voice,
}: {
  scenario: Scenario;
  messages: ChatMessage[];
  simState: SimulationState;
  emotionMeta: EmotionMeta;
  paceLabel: string;
  elapsedSeconds: number;
  aiMode: 'gemini' | 'demo';
  isGenerating: boolean;
  isPaused: boolean;
  error: string | null;
  onClearError: () => void;
  onSendMessage: (text: string) => void;
  onEndSimulation: () => void;
  onBackToDashboard: () => void;
  voice: {
    speechSupported: boolean;
    ttsSupported: boolean;
    isListening: boolean;
    interimTranscript: string;
    isSpeaking: boolean;
    isMuted: boolean;
    voiceError: string | null;
    setVoiceError: (msg: string | null) => void;
    repeatLast: () => void;
    stopSpeaking: () => void;
    toggleMute: () => void;
    toggleListening: () => void;
  };
}) {
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
      <div className="flex items-center justify-between gap-4 mb-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5F6368] hover:text-[#2B2D2F] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Scenarios
        </button>

        <button
          type="button"
          onClick={() => setMobileProfileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium rounded-full border border-[#D8CBB8] bg-[#FFFDF9] px-3 py-1.5 text-[#3B3E41] cursor-pointer"
        >
          Margaret · {emotionMeta.label}
          {mobileProfileOpen ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Collapsible profile card on mobile/tablet */}
      {mobileProfileOpen && (
        <div className="lg:hidden mb-4">
          <ResidentPanel
            scenario={scenario}
            simState={simState}
            emotionMeta={emotionMeta}
            paceLabel={paceLabel}
            elapsedSeconds={elapsedSeconds}
            aiMode={aiMode}
            isSpeaking={voice.isSpeaking}
            isPaused={isPaused}
          />
        </div>
      )}

      {/* Desktop two-panel layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="hidden lg:block lg:col-span-4">
          <ResidentPanel
            scenario={scenario}
            simState={simState}
            emotionMeta={emotionMeta}
            paceLabel={paceLabel}
            elapsedSeconds={elapsedSeconds}
            aiMode={aiMode}
            isSpeaking={voice.isSpeaking}
            isPaused={isPaused}
          />
        </div>

        <div className="lg:col-span-8">
          <ConversationPanel
            messages={messages}
            emotionalState={simState.emotionalState}
            isGenerating={isGenerating}
            isPaused={isPaused}
            error={error}
            onClearError={onClearError}
            onSendMessage={onSendMessage}
            onEndSimulation={onEndSimulation}
            voice={voice}
          />
        </div>
      </div>
    </div>
  );
}
