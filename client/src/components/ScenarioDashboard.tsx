import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Brain,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { MargaretPortrait } from './MargaretPortrait';
import { ModeBadge } from './ModeBadge';
import type { Scenario } from '../types';
import { DEFAULT_EMOTIONS } from '../types';

export function ScenarioDashboard({
  scenario,
  aiMode,
  onStartConversation,
  onBackHome,
}: {
  scenario: Scenario;
  aiMode: 'gemini' | 'demo';
  onStartConversation: () => void;
  onBackHome: () => void;
}) {
  const initialEmotion = DEFAULT_EMOTIONS[scenario.resident.initialEmotionalState];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5F6368] hover:text-[#2B2D2F] mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6F8F7D] mb-1.5">
            Simulation Dashboard
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#2B2D2F] tracking-tight">
            Choose a Training Scenario
          </h1>
          <p className="text-sm sm:text-base text-[#5F6368] mt-1.5">
            Begin with Margaret’s morning routine. Take your time—there is no rush.
          </p>
        </div>
        <ModeBadge mode={aiMode} />
      </div>

      {aiMode === 'demo' && (
        <div className="mb-6 rounded-2xl border border-[#D8CFE4] bg-[#F3EFF8] px-4 py-3 text-xs sm:text-sm text-[#4A4163] flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#7B7199]" />
          <p>
            <strong>Demo Mode is active</strong> because <code className="px-1 py-0.5 rounded bg-white/70">GEMINI_API_KEY</code> is not configured on the server. Margaret will respond using our clearly labelled adaptive simulation engine so you can test the full experience. Add your Gemini key to <code className="px-1 py-0.5 rounded bg-white/70">server/.env</code> to enable live Gemini AI.
          </p>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="card-warm rounded-[2rem] overflow-hidden"
      >
        {/* Top Banner */}
        <div className="bg-[#F4EEE5] border-b border-[#E5DACB] px-6 sm:px-9 py-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <MargaretPortrait
              emotionalState={scenario.resident.initialEmotionalState}
              size="lg"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E7EFEA] text-[#2F4E3D] text-xs font-medium px-2.5 py-0.5 border border-[#C6D8CC]">
                  <Sparkles className="w-3 h-3" />
                  Fully Functional Scenario
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 text-[#5F6368] text-xs px-2.5 py-0.5 border border-[#DFD4C4]">
                  <Clock className="w-3 h-3" />
                  {scenario.estimatedMinutes}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#2B2D2F]">
                {scenario.title}
              </h2>
              <p className="text-xs text-[#6B6E73]">{scenario.resident.label}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartConversation}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3E5A4B] hover:bg-[#31483B] text-[#FBF8F3] font-medium px-7 py-3.5 shadow-sm transition-all shrink-0 cursor-pointer"
          >
            Start Conversation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Resident Profile */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E7DAC9] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#2B2D2F] text-sm uppercase tracking-wider">
                  Resident Profile
                </h3>
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: initialEmotion.badgeBg,
                    color: initialEmotion.badgeText,
                  }}
                >
                  {initialEmotion.label}
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 pb-2 border-b border-[#ECE2D4]">
                  <dt className="text-[#6B6E73]">Name &amp; Age</dt>
                  <dd className="font-medium text-[#2B2D2F]">
                    {scenario.resident.name}, {scenario.resident.age}
                  </dd>
                </div>
                <div className="pb-2 border-b border-[#ECE2D4]">
                  <dt className="text-[#6B6E73] mb-1.5">Personality</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {scenario.resident.personality.map((trait) => (
                      <span
                        key={trait}
                        className="text-xs bg-white border border-[#E2D6C5] text-[#4B4E52] px-2.5 py-1 rounded-full"
                      >
                        {trait}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="pb-2 border-b border-[#ECE2D4]">
                  <dt className="text-[#6B6E73] mb-1 flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-[#8D84A8]" />
                    Memory
                  </dt>
                  <dd className="text-[#3C4043] leading-relaxed">{scenario.resident.memory}</dd>
                </div>
                <div>
                  <dt className="text-[#6B6E73] mb-1 flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-[#6F8F7D]" />
                    Current Situation
                  </dt>
                  <dd className="text-[#3C4043] leading-relaxed">
                    {scenario.resident.currentSituation}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Scenario Description & Learning Objectives */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-medium text-[#2B2D2F] mb-2">
                  Scenario Overview
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#55595E]">
                  {scenario.description}
                </p>
              </div>

              <div className="rounded-2xl bg-[#E7EFEA]/55 border border-[#CFE0D4] p-5 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#335241]">
                  Primary Objective
                </h4>
                <p className="text-sm text-[#274434] leading-relaxed font-medium">
                  {scenario.resident.objective}
                </p>
              </div>

              <div>
                <h3 className="font-display text-xl font-medium text-[#2B2D2F] mb-3">
                  Learning Objectives
                </h3>
                <ul className="space-y-2.5">
                  {scenario.learningObjectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5 text-sm text-[#4D5155]">
                      <CheckCircle2 className="w-4 h-4 text-[#6F8F7D] shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECE2D4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#6B6E73] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6F8F7D] shrink-0" />
                Privacy note: Conversation history stays in your active session unless you choose to
                save a summary.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
