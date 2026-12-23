import type { EmotionalStateId } from '../types';

/**
 * Refined editorial illustrated portrait of Margaret (82).
 * Uses soft, painterly warm ivory, sage green, beige, and muted lavender tones
 * with dignified natural proportions and subtle emotional posture cues.
 */
export function MargaretPortrait({
  emotionalState = 'slightly_anxious',
  size = 'md',
  speaking = false,
}: {
  emotionalState?: EmotionalStateId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  speaking?: boolean;
}) {
  const dim =
    size === 'xs'
      ? 'w-9 h-9'
      : size === 'sm'
        ? 'w-11 h-11'
        : size === 'lg'
          ? 'w-28 h-28'
          : 'w-20 h-20';

  const isWarm = emotionalState === 'comfortable' || emotionalState === 'reassured';
  const isTense =
    emotionalState === 'irritated' ||
    emotionalState === 'defensive' ||
    emotionalState === 'withdrawn';
  const isWorried = emotionalState === 'worried' || emotionalState === 'hesitant';

  const mouthPath = isWarm
    ? 'M41.5 60.5 Q50 66.2 58.5 60.5'
    : isTense
      ? 'M43 62.6 Q50 59.8 57 62.6'
      : isWorried
        ? 'M43 61.8 Q50 60.8 57 61.8'
        : 'M42.5 61.2 Q50 63.6 57.5 61.2';

  const leftBrow = isTense
    ? 'M34 45.5 Q39 46.8 44 47.4'
    : isWorried
      ? 'M34 47.2 Q39 44.5 44 45.6'
      : 'M34 46.2 Q39 44.2 44 45.5';

  const rightBrow = isTense
    ? 'M56 47.4 Q61 46.8 66 45.5'
    : isWorried
      ? 'M56 45.6 Q61 44.5 66 47.2'
      : 'M56 45.5 Q61 44.2 66 46.2';

  const backdrop = isWarm
    ? '#DFEBE3'
    : isTense
      ? '#EDE1DA'
      : emotionalState === 'slightly_anxious'
        ? '#ECE7F3'
        : '#EAE2D6';

  return (
    <div className={`relative shrink-0 ${dim}`}>
      {speaking && (
        <span
          className="absolute -inset-1 rounded-full bg-[#6F8F7D]/30 animate-gentle-pulse"
          aria-hidden="true"
        />
      )}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full rounded-full overflow-hidden shadow-sm border border-[#DED2C2]"
        role="img"
        aria-label="Illustrated portrait of Margaret, an 82-year-old virtual resident"
      >
        {/* Warm studio backdrop */}
        <rect width="100" height="100" fill={backdrop} />
        <circle cx="80" cy="20" r="34" fill="#FBF8F3" fillOpacity="0.45" />
        <circle cx="18" cy="85" r="28" fill="#D9CFC1" fillOpacity="0.3" />

        {/* Back hair bun / silver curls */}
        <ellipse cx="50" cy="25" rx="16" ry="12" fill="#BDBDC4" />
        <ellipse cx="32" cy="40" rx="10" ry="13" fill="#C9C9D0" />
        <ellipse cx="68" cy="40" rx="10" ry="13" fill="#C9C9D0" />

        {/* Cozy sage-green knit cardigan shoulders */}
        <path
          d="M14 102 C16 78, 30 72, 50 72 C70 72, 84 78, 86 102 Z"
          fill="#6F8F7D"
        />
        {/* Subtle knit lapel texture */}
        <path d="M36 74 L48 100 L42 100 L29 78 Z" fill="#5D7C6B" fillOpacity="0.55" />
        <path d="M64 74 L52 100 L58 100 L71 78 Z" fill="#5D7C6B" fillOpacity="0.55" />

        {/* Cream blouse collar */}
        <path d="M38 72 Q50 86 62 72 L58 68 L42 68 Z" fill="#FBF7F0" />
        <path d="M40 73 L46 79 L50 75 L54 79 L60 73" stroke="#E0D5C5" strokeWidth="1.2" fill="none" />

        {/* Neck */}
        <path d="M43 66 L43 75 Q50 79 57 75 L57 66 Z" fill="#EAD0BA" />
        <path d="M44 68 Q50 71 56 68" stroke="#D5B39A" strokeWidth="1" fill="none" strokeOpacity="0.5" />

        {/* Face shape — dignified natural warmth */}
        <ellipse cx="50" cy="49" rx="18.5" ry="21.5" fill="#F2DBC6" />
        {/* Soft cheek warmth */}
        <ellipse cx="38.5" cy="55.5" rx="4.2" ry="2.6" fill="#E3B39F" fillOpacity={isWarm ? 0.55 : 0.35} />
        <ellipse cx="61.5" cy="55.5" rx="4.2" ry="2.6" fill="#E3B39F" fillOpacity={isWarm ? 0.55 : 0.35} />

        {/* Ears + delicate pearl studs */}
        <ellipse cx="31.3" cy="51" rx="2.7" ry="4.4" fill="#E9CCB4" />
        <ellipse cx="68.7" cy="51" rx="2.7" ry="4.4" fill="#E9CCB4" />
        <circle cx="31.6" cy="54.2" r="1.4" fill="#FCFBF7" stroke="#D3C8B8" strokeWidth="0.4" />
        <circle cx="68.4" cy="54.2" r="1.4" fill="#FCFBF7" stroke="#D3C8B8" strokeWidth="0.4" />

        {/* Soft silver hair framing forehead */}
        <path
          d="M31 45 C30 30, 41 22, 51 22 C62 22, 71 30, 69 46 C66 36, 59 31, 51 32 C42 33, 35 37, 31 45 Z"
          fill="#D4D4DA"
        />
        <path
          d="M34 39 C40 31, 52 29, 64 36"
          stroke="#EBEBEF"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M42 26 C46 28, 49 30, 50 32"
          stroke="#B4B5BE"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
        />

        {/* Delicate forehead lines */}
        <path d="M43 40.5 Q50 39.5 57 40.5" stroke="#D7BA9F" strokeWidth="0.7" fill="none" strokeOpacity="0.6" />

        {/* Eyebrows */}
        <path d={leftBrow} stroke="#9D9EA7" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d={rightBrow} stroke="#9D9EA7" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Gentle expressive eyes */}
        <ellipse cx="40.5" cy="50" rx="2.2" ry={isWarm ? 2.1 : 2} fill="#3C4649" />
        <ellipse cx="59.5" cy="50" rx="2.2" ry={isWarm ? 2.1 : 2} fill="#3C4649" />
        <circle cx="41.2" cy="49.3" r="0.65" fill="#FFFFFF" />
        <circle cx="60.2" cy="49.3" r="0.65" fill="#FFFFFF" />

        {/* Subtle gentle glasses (fine warm gold/charcoal wire frames) */}
        <circle cx="40.5" cy="50.2" r="5.9" fill="#FFFFFF" fillOpacity="0.08" stroke="#8C7E6D" strokeWidth="0.85" />
        <circle cx="59.5" cy="50.2" r="5.9" fill="#FFFFFF" fillOpacity="0.08" stroke="#8C7E6D" strokeWidth="0.85" />
        <path d="M46.4 50 Q50 48.8 53.6 50" stroke="#8C7E6D" strokeWidth="0.85" fill="none" />

        {/* Soft nose */}
        <path d="M50 51.5 Q48.2 56.2 50.2 57 Q51.8 57.2 52.6 56.2" stroke="#CAA88C" strokeWidth="1.15" fill="none" strokeLinecap="round" />

        {/* Gentle smile lines */}
        <path d="M36.8 56.5 Q37.5 60 39 62" stroke="#CFAF94" strokeWidth="0.7" fill="none" strokeOpacity="0.65" />
        <path d="M63.2 56.5 Q62.5 60 61 62" stroke="#CFAF94" strokeWidth="0.7" fill="none" strokeOpacity="0.65" />

        {/* Mouth */}
        <path d={mouthPath} stroke="#A46D61" strokeWidth="1.7" fill="none" strokeLinecap="round" />

        {/* Delicate pearl necklace */}
        <g fill="#FAF7F1" stroke="#D7CEBF" strokeWidth="0.3">
          <circle cx="42" cy="74.5" r="1.4" />
          <circle cx="45.2" cy="76.3" r="1.4" />
          <circle cx="48.5" cy="77.1" r="1.4" />
          <circle cx="51.8" cy="77.1" r="1.4" />
          <circle cx="55" cy="76.3" r="1.4" />
          <circle cx="58.2" cy="74.5" r="1.4" />
        </g>
      </svg>
    </div>
  );
}
