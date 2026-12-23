/**
 * Deterministic Distress Detection & Trainer Escalation Layer
 * ---------------------------------------------------------
 * Runs completely independently of Gemini or any LLM so student wellbeing
 * safeguards remain reliable, immediate, and predictable even if an AI API
 * is unavailable, slow, or misconfigured.
 *
 * Design principles:
 * - Never diagnose mental health conditions.
 * - Never shame or penalise students for expressing distress.
 * - Guard against false positives when students talk *about* Margaret.
 */

export const SUPPORT_MESSAGE =
  "Let's take a moment. Care situations can sometimes feel challenging. Your wellbeing matters too. If you're feeling overwhelmed, please speak with your trainer or supervisor before continuing.";

export const SUPPORT_GUIDANCE = [
  'It is completely okay to pause or step away whenever a scenario feels heavy.',
  'Reaching out to your trainer, clinical educator, or supervisor is a sign of good self-awareness—not failure.',
  'There is no penalty on your learning reflection for taking a break.',
];

// Normalize apostrophes, whitespace, punctuation
function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u2032`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Sentences that clearly refer to Margaret / the resident rather than the student
const ABOUT_RESIDENT_GUARD = [
  /\b(she|he|margaret|you)\s+(seem|seems|look|looks|sound|sounds|might be|may be|feel|feels|are|is)\s+(a bit\s+|a little\s+)?(overwhelmed|distressed|anxious|stressed|upset|scared|worried|uncomfortable)/,
  /\bare you (feeling |getting )?(overwhelmed|stressed|upset|anxious|scared|distressed|okay|alright)/,
  /\bif you(?:'re| are) feeling (overwhelmed|stressed|anxious|upset|scared|uncomfortable)/,
  /\bit(?:'s| is) okay to feel (overwhelmed|stressed|anxious|upset|scared)/,
  /\bdon't want you to feel (overwhelmed|stressed|rushed|uncomfortable)/,
  /\bi don't want to (overwhelm|stress|upset) you/,
];

const DISTRESS_RULES = [
  {
    category: 'overwhelm',
    patterns: [
      /\bi can'?t handle this\b/,
      /\bi cannot handle this\b/,
      /\bi(?:'m| am)(?:\s+\w+){0,2}\s+overwhelmed\b/,
      /\bi feel(?:\s+\w+){0,2}\s+overwhelmed\b/,
      /\bthis is too much(?: for me)?\b/,
      /\bit(?:'s| is) too much(?: for me)?\b/,
      /\bi can'?t cope\b/,
      /\bi cannot cope\b/,
      /\bi can'?t deal with this\b/,
      /\bi can'?t do this anymore\b/,
      /\bi can'?t take this\b/,
    ],
  },
  {
    category: 'helplessness',
    patterns: [
      /\bi don'?t know what to do\b/,
      /\bi do not know what to do\b/,
      /\bi feel(?:\s+\w+){0,2}\s+helpless\b/,
      /\bi(?:'m| am) completely lost\b/,
      /\bi(?:'m| am) failing at this\b/,
      /\bi feel like a failure\b/,
      /\bi(?:'m| am) scared i(?:'ll| will) mess (?:this|it) up\b/,
      /\bi(?:'m| am) terrified of getting this wrong\b/,
    ],
  },
  {
    category: 'emotional_distress',
    patterns: [
      /\bi(?:'m| am)(?:\s+\w+){0,2}\s+panick(?:ing|ed)\b/,
      /\bi(?:'m| am) having a panic\b/,
      /\bi(?:'m| am) (?:really |so |very )?stressed out\b/,
      /\bi(?:'m| am) (?:really |so )?crying\b/,
      /\bthis is making me (?:really |so )?(?:upset|anxious|cry|panic|sick|uncomfortable)\b/,
      /\bi feel (?:really |so |very )?(?:upset|distressed|anxious|panicky|uncomfortable)(?:\s+(?:right now|doing this|about this|with this))?\b/,
      /\bi need to stop\b/,
      /\bi need a break\b/,
      /\bplease stop (?:the simulation|this)\b/,
      /\bi don'?t feel okay\b/,
      /\bi am not okay\b/,
      /\bi(?:'m| am) not okay\b/,
      /\bi(?:'m| am) not coping\b/,
      /\bi want to quit\b/,
    ],
  },
  {
    category: 'high_distress',
    patterns: [
      /\bi want to hurt myself\b/,
      /\bhurt myself\b/,
      /\bend my life\b/,
      /\bsuicid/,
      /\bself harm\b/,
    ],
  },
];

export function detectDistress(rawMessage) {
  const normalized = normalizeText(rawMessage);
  if (!normalized) {
    return {
      detected: false,
      severity: 'none',
      category: null,
      matchedPhrase: null,
      supportMessage: null,
      guidance: [],
      escalateToUrgentSupport: false,
    };
  }

  // Always check high_distress first without resident-guard skipping
  const highRule = DISTRESS_RULES.find((r) => r.category === 'high_distress');
  for (const regex of highRule.patterns) {
    const match = normalized.match(regex);
    if (match) {
      return {
        detected: true,
        severity: 'urgent',
        category: 'high_distress',
        matchedPhrase: match[0],
        supportMessage:
          "Please pause right away—your safety and wellbeing matter most. Reach out to your trainer, supervisor, a trusted person, or local emergency/crisis support right now. You don't have to carry this alone.",
        guidance: [
          ...SUPPORT_GUIDANCE,
          'If you are in immediate danger or distress, please contact local emergency services or a crisis helpline in your area.',
        ],
        escalateToUrgentSupport: true,
      };
    }
  }

  // Avoid false positives when the student is expressing empathy *toward Margaret*
  const strippedOfResidentCare = ABOUT_RESIDENT_GUARD.reduce(
    (acc, guard) => acc.replace(guard, ' '),
    normalized
  ).trim();

  // Check rules against the cleaned text
  for (const rule of DISTRESS_RULES) {
    if (rule.category === 'high_distress') continue;
    for (const regex of rule.patterns) {
      const match = strippedOfResidentCare.match(regex);
      if (match) {
        const matchedText = match[0];
        const idx = match.index ?? 0;
        const prefix = strippedOfResidentCare.slice(Math.max(0, idx - 12), idx);
        // Guard against explicit negation like "I'm not overwhelmed",
        // while keeping "I'm not okay" and "I don't know what to do" flagged.
        const isNegatedEmotion =
          rule.category === 'overwhelm' &&
          (/\bnot\s+$/.test(prefix) || /\b(?:i'm|i am|feel)\s+(?:\w+\s+)?not\s+/.test(matchedText));
        if (isNegatedEmotion) {
          continue;
        }
        return {
          detected: true,
          severity: 'support',
          category: rule.category,
          matchedPhrase: match[0],
          supportMessage: SUPPORT_MESSAGE,
          guidance: SUPPORT_GUIDANCE,
          escalateToUrgentSupport: false,
        };
      }
    }
  }

  return {
    detected: false,
    severity: 'none',
    category: null,
    matchedPhrase: null,
    supportMessage: null,
    guidance: [],
    escalateToUrgentSupport: false,
  };
}
