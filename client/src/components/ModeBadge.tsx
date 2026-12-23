import { Sparkles, FlaskConical } from 'lucide-react';

export function ModeBadge({
  mode,
  compact = false,
}: {
  mode: 'gemini' | 'demo' | string;
  compact?: boolean;
}) {
  const isLive = mode === 'gemini';

  if (isLive) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#BBD1C3] bg-[#E7EFEA] text-[#2B4A39] font-medium ${
          compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
        }`}
        title="Responses are generated live using Google Gemini API"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {compact ? 'Live Gemini AI' : 'Live AI · Google Gemini'}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#D4CBE2] bg-[#EFEBF5] text-[#4E4569] font-medium ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
      title="GEMINI_API_KEY is not configured. Running clearly labelled Demo Mode with adaptive simulated responses."
    >
      <FlaskConical className="w-3.5 h-3.5" />
      {compact ? 'Demo Mode' : 'Demo Mode · Simulated AI'}
    </span>
  );
}
