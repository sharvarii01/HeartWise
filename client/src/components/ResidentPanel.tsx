import { Clock, ShieldAlert, Heart, Brain } from 'lucide-react';
import { MargaretPortrait } from './MargaretPortrait';
import { ModeBadge } from './ModeBadge';
import type { EmotionMeta, Scenario, SimulationState } from '../types';

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ResidentPanel({
  scenario,
  simState,
  emotionMeta,
  paceLabel,
  elapsedSeconds,
  aiMode,
  isSpeaking,
  isPaused,
}: {
  scenario: Scenario;
  simState: SimulationState;
  emotionMeta: EmotionMeta;
  paceLabel: string;
  elapsedSeconds: number;
  aiMode: 'gemini' | 'demo';
  isSpeaking: boolean;
  isPaused: boolean;
}) {
  return (
    <aside className="card-warm rounded-3xl p-5 sm:p-6 flex flex-col gap-5 h-full">
      {/* Header portrait & identity */}
      <div className="flex flex-col items-center text-center gap-3 pb-4 border-b border-[#ECE2D4]">
        <MargaretPortrait
          emotionalState={simState.emotionalState}
          size="lg"
          speaking={isSpeaking}
        />
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-medium text-[#2B2D2F]">
            {scenario.resident.name}, {scenario.resident.age}
          </h2>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B6E73]">
            {scenario.resident.label}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {scenario.resident.personality.map((trait) => (
            <span
              key={trait}
              className="text-xs px-2.5 py-0.5 rounded-full bg-[#F5EFE6] border border-[#E4D8C7] text-[#524E48]"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>

      {/* Emotional State (subtle, calm) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#6B6E73]">
          <span className="uppercase tracking-[0.12em]">Current Mood</span>
          <span className="text-[11px] text-[#5F6368]">{paceLabel}</span>
        </div>
        <div
          className="rounded-2xl p-3.5 border transition-colors duration-500"
          style={{
            backgroundColor: emotionMeta.badgeBg,
            borderColor: `${emotionMeta.ringColor}40`,
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-500"
              style={{ backgroundColor: emotionMeta.ringColor }}
            />
            <span
              className="font-semibold text-sm"
              style={{ color: emotionMeta.badgeText }}
              data-testid="margaret-emotion"
            >
              {emotionMeta.label}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#454A4D]">{emotionMeta.summary}</p>
        </div>
      </div>

      {/* Scenario Objective */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B6E73] flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5 text-[#6F8F7D]" />
          Scenario Objective
        </h3>
        <p className="text-xs sm:text-[13px] leading-relaxed text-[#4D5155] bg-[#FAF6F0] border border-[#EAE0D0] rounded-2xl p-3.5">
          {scenario.resident.objective}
        </p>
      </div>

      {/* Gentle Context Reminder */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B6E73] flex items-center gap-1.5">
          <Brain className="w-3.5 h-3.5 text-[#8D84A8]" />
          Memory Context
        </h3>
        <p className="text-xs leading-relaxed text-[#5F6368]">
          {scenario.resident.memory}
        </p>
      </div>

      {/* Footer: Timer & AI mode */}
      <div className="mt-auto pt-4 border-t border-[#ECE2D4] space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#5F6368]">
            <Clock className="w-3.5 h-3.5 text-[#6F8F7D]" />
            Session Timer
          </span>
          <span
            className="font-mono text-sm font-medium text-[#2B2D2F] tabular-nums"
            data-testid="session-timer"
          >
            {formatTimer(elapsedSeconds)}
            {isPaused && <span className="ml-1.5 text-[11px] font-sans text-[#B87A62]">Paused</span>}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <ModeBadge mode={aiMode} compact />
        </div>

        <p className="text-[11px] leading-snug text-[#73767B] flex items-start gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8D84A8]" />
          If you feel overwhelmed at any point, simply say so—we will pause immediately.
        </p>
      </div>
    </aside>
  );
}
