import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Download,
  HeartHandshake,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Quote,
} from 'lucide-react';
import { ModeBadge } from './ModeBadge';
import { saveSessionSummary } from '../services/api';
import { DEFAULT_EMOTIONS, type FeedbackReport } from '../types';

export function FeedbackReportView({
  report,
  scenarioId,
  durationSeconds,
  persistenceEnabled,
  onPracticeAgain,
  onBackDashboard,
}: {
  report: FeedbackReport;
  scenarioId: string;
  durationSeconds: number;
  persistenceEnabled: boolean;
  onPracticeAgain: () => void;
  onBackDashboard: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);

  const endEmotion = DEFAULT_EMOTIONS[report.endingEmotionalState] || DEFAULT_EMOTIONS.slightly_anxious;

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await saveSessionSummary({
        scenarioId,
        overallScore: report.overallScore,
        headline: report.headline,
        categories: report.categories.map((c) => ({
          key: c.key,
          label: c.label,
          score: c.score,
        })),
        endingEmotionalState: report.endingEmotionalState,
        turnCount: report.turnCount,
        durationSeconds,
        mode: report.mode,
      });
      if (res.saved) {
        setSavedOk(true);
        setSaveMessage('Anonymized session summary saved.');
      } else {
        setSaveMessage(
          res.message || 'Optional database storage is not enabled. Use Download Summary instead.'
        );
      }
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Unable to save session summary.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      '# HEARTWISE — Session Reflection Summary',
      `Scenario: Helping Margaret Take a Shower`,
      `Overall Formative Score: ${report.overallScore}/100`,
      `Headline: ${report.headline}`,
      `Summary: ${report.summary}`,
      `Mode: ${report.mode}`,
      '',
      '## Category Scores (Formative Guidance)',
      ...report.categories.map((c) => `- ${c.label}: ${c.score}/100 — ${c.insight}`),
      '',
      '## What You Did Well',
      ...report.didWell.map((d) => `- ${d}`),
      '',
      '## Areas to Improve',
      ...report.areasToImprove.map((a) => `- ${a}`),
      '',
      `Closing Thought: "${report.finalMessage}"`,
      '',
      `Note: ${report.disclaimer}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `heartwise-reflection-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-warm rounded-[2rem] p-7 sm:p-9"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#6F8F7D]">
                End-of-Session Reflection
              </span>
              <ModeBadge mode={report.mode === 'gemini' ? 'gemini' : 'demo'} compact />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#2B2D2F]">
              {report.headline}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#55595E]">{report.summary}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#6B6E73]">
              <span>Turns: {report.turnCount}</span>
              <span>·</span>
              <span>
                Margaret ended feeling:{' '}
                <strong
                  className="px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: endEmotion.badgeBg,
                    color: endEmotion.badgeText,
                  }}
                >
                  {endEmotion.label}
                </strong>
              </span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center justify-center rounded-3xl bg-[#F4EEE5] border border-[#E5DACB] px-7 py-5 min-w-[164px]">
            <span className="text-xs uppercase tracking-[0.14em] text-[#6B6E73] mb-1">
              Formative Score
            </span>
            <span className="font-display text-5xl font-medium text-[#3E5A4B] tabular-nums">
              {report.overallScore}
            </span>
            <span className="text-xs text-[#6B6E73] mt-0.5">out of 100</span>
          </div>
        </div>

        {report.fallbackNotice && (
          <div className="mt-5 rounded-2xl border border-[#D8CFE4] bg-[#F3EFF8] px-4 py-3 text-xs text-[#4C4366]">
            {report.fallbackNotice}
          </div>
        )}

        {report.distressNote && (
          <div className="mt-5 rounded-2xl border border-[#D8CFE4] bg-[#EFEBF5] px-4 py-3.5 text-sm text-[#493F63] flex items-start gap-2.5">
            <HeartHandshake className="w-5 h-5 shrink-0 mt-0.5 text-[#7B7199]" />
            <p>{report.distressNote}</p>
          </div>
        )}
      </motion.div>

      {/* 6 Category Scores */}
      <div className="card-soft rounded-[2rem] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-[#2B2D2F]">
            Communication Dimensions
          </h2>
          <p className="text-xs text-[#6B6E73]">
            Evaluates empathy &amp; respect for consent—not shower compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.categories.map((cat, idx) => (
            <div
              key={cat.key}
              className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC9] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-sm text-[#2B2D2F]">{cat.label}</span>
                <span className="text-sm font-semibold text-[#3E5A4B] tabular-nums">
                  {cat.score}/100
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E6DDD0] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${cat.score}%` }}
                  transition={{ duration: 0.7, delay: idx * 0.06 }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor:
                      cat.score >= 75 ? '#5D8770' : cat.score >= 55 ? '#8D84A8' : '#B87A62',
                  }}
                />
              </div>
              <p className="text-xs text-[#5F6368] leading-relaxed">{cat.insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* What you did well / Areas to improve */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[2rem] bg-[#E7EFEA]/70 border border-[#C9DBD0] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#244132] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#4E7A61]" />
            What you did well
          </h2>
          <ul className="space-y-2.5 text-sm text-[#314E3E]">
            {report.didWell.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4E7A61] mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {report.positiveExamples.length > 0 && (
            <div className="pt-3 space-y-2.5 border-t border-[#C4D7CB]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3E634E]">
                Highlights from your conversation
              </p>
              {report.positiveExamples.map((ex, i) => (
                <div key={i} className="rounded-xl bg-white/75 border border-[#CFE0D5] p-3 text-xs space-y-1">
                  <p className="italic text-[#2B2D2F] flex items-start gap-1.5">
                    <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#5D8770]" />
                    “{ex.quote}”
                  </p>
                  <p className="text-[#455F50]">{ex.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[2rem] bg-[#FAF4EC] border border-[#E5D7C4] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#4F3E2D] flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#9C7853]" />
            Areas to improve
          </h2>
          <ul className="space-y-2.5 text-sm text-[#57493B]">
            {report.areasToImprove.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9C7853] mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {report.improvementExamples.length > 0 && (
            <div className="pt-3 space-y-2.5 border-t border-[#E4D5C0]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7D6347]">
                Moments to revisit
              </p>
              {report.improvementExamples.map((ex, i) => (
                <div key={i} className="rounded-xl bg-white/80 border border-[#E7D8C4] p-3 text-xs space-y-1.5">
                  <p className="italic text-[#2B2D2F] flex items-start gap-1.5">
                    <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B87A62]" />
                    “{ex.quote}”
                  </p>
                  <p className="text-[#6B5442]">{ex.note}</p>
                  {ex.suggestion && (
                    <p className="text-[#365443] bg-[#EDF4EF] rounded-lg px-2.5 py-1.5">
                      {ex.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Suggestions + Closing Quote */}
      <div className="card-soft rounded-[2rem] p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <h3 className="font-display text-xl font-medium text-[#2B2D2F] flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-[#8D84A8]" />
            Phrases to carry into your next practice
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {report.suggestions.map((s) => (
              <div
                key={s}
                className="rounded-2xl bg-[#F6F2FA] border border-[#DFD6EA] p-4 text-xs sm:text-[13px] leading-relaxed text-[#484060]"
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        <blockquote className="rounded-2xl bg-[#F4EEE5] border border-[#E5DACB] p-6 text-center space-y-1">
          <p className="font-display text-xl sm:text-2xl font-medium text-[#2B2D2F] leading-snug">
            “{report.finalMessage}”
          </p>
        </blockquote>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#ECE2D4]">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onPracticeAgain}
              className="inline-flex items-center gap-2 rounded-full bg-[#3E5A4B] hover:bg-[#31483B] text-[#FBF8F3] text-sm font-medium px-6 py-2.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Again
            </button>
            <button
              type="button"
              onClick={onBackDashboard}
              className="inline-flex items-center gap-2 rounded-full border border-[#D5C9B7] bg-white hover:bg-[#F3ECE2] text-[#3B3E41] text-sm font-medium px-5 py-2.5 transition-colors cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5C9B7] bg-white hover:bg-[#F3ECE2] text-[#45494D] text-xs font-medium px-4 py-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Summary
            </button>

            {persistenceEnabled && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || savedOk}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C2D4C8] bg-[#E7EFEA] hover:bg-[#DAE7DF] text-[#2B4A39] text-xs font-medium px-4 py-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {savedOk ? 'Saved' : 'Save Summary'}
              </button>
            )}
          </div>
        </div>

        {saveMessage && (
          <p className="text-xs text-[#4C5C53] text-right">{saveMessage}</p>
        )}

        <p className="text-[11px] leading-relaxed text-[#717479] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#6F8F7D]" />
          <span>{report.disclaimer}</span>
        </p>
      </div>
    </div>
  );
}
