import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { analyzeStudentMessage } from './demoEngine.js';

export const CLOSING_MESSAGE =
  'Good care is not just about completing a task. It is about making someone feel safe, respected, and heard.';

function clampScore(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 50;
  return Math.max(10, Math.min(100, Math.round(n)));
}

function buildScoreSummary(score) {
  if (score >= 82) return 'Strong practice';
  if (score >= 65) return 'Developing well';
  if (score >= 48) return 'Growing foundation';
  return 'Focus area for next practice';
}

function shortQuote(text, max = 120) {
  const cleaned = String(text || '').trim().replace(/\s+/g, ' ');
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trim()}…`;
}

export function generateDeterministicFeedback({
  history = [],
  state = {},
  distressEvents = 0,
  mode = 'demo',
}) {
  const studentMessages = history.filter((m) => m.role === 'student' && m.content?.trim());

  const counts = {
    empathy: 0,
    respect: 0,
    patience: 0,
    listening: 0,
    permission: 0,
    choice: 0,
    reassurance: 0,
    safety: 0,
    apology: 0,
    refusalRespected: 0,
    rushing: 0,
    ordering: 0,
    forceful: 0,
    dismissing: 0,
    threatening: 0,
    ignoringRefusal: 0,
    condescending: 0,
  };

  const positiveExamples = [];
  const improvementExamples = [];

  for (const msg of studentMessages) {
    const a = analyzeStudentMessage(msg.content);
    const f = a.flags;
    if (f.hasEmpathy) counts.empathy++;
    if (f.hasRespect || f.hasGreeting) counts.respect++;
    if (f.hasPatience) counts.patience++;
    if (f.hasListening) counts.listening++;
    if (f.hasPermission) counts.permission++;
    if (f.hasChoice) counts.choice++;
    if (f.hasReassurance) counts.reassurance++;
    if (f.hasSafetyAddress) counts.safety++;
    if (f.hasApology) counts.apology++;
    if (f.hasRefusalRespect) counts.refusalRespected++;
    if (f.hasRushing) counts.rushing++;
    if (f.hasOrdering) counts.ordering++;
    if (f.hasForceful) counts.forceful++;
    if (f.hasDismissing) counts.dismissing++;
    if (f.hasThreatening) counts.threatening++;
    if (f.hasIgnoringRefusal) counts.ignoringRefusal++;
    if (f.hasCondescending) counts.condescending++;

    if (a.positive.length > 0 && a.negative.length === 0 && positiveExamples.length < 3) {
      positiveExamples.push({
        quote: shortQuote(msg.content),
        note:
          f.hasSafetyAddress
            ? 'You responded directly to Margaret’s fear of slipping with practical reassurance.'
            : f.hasChoice
              ? 'You offered Margaret a genuine choice, supporting her independence.'
              : f.hasPermission
                ? 'You asked permission instead of assuming consent.'
                : f.hasEmpathy
                  ? 'You acknowledged Margaret’s feelings before moving forward.'
                  : f.hasPatience
                    ? 'You gave Margaret unhurried space and reassured her there was no rush.'
                    : f.hasListening
                      ? 'You invited Margaret to share what was bothering her.'
                      : 'You spoke warmly and respectfully.',
      });
    }

    if (a.negative.length > 0 && improvementExamples.length < 3) {
      improvementExamples.push({
        quote: shortQuote(msg.content),
        note:
          f.hasForceful || f.hasThreatening || f.hasIgnoringRefusal
            ? 'This phrasing removes Margaret’s sense of safety and right to choose.'
            : f.hasOrdering
              ? 'Commands can make an independent adult feel talked down to or trapped.'
              : f.hasRushing
                ? 'Hurrying the conversation increases anxiety around personal care.'
                : f.hasDismissing
                  ? 'Brushing aside concerns makes it harder for a resident to share real fears.'
                  : 'Try using calm, adult-to-adult wording that preserves dignity.',
        suggestion:
          f.hasRushing || f.hasOrdering || f.hasForceful
            ? 'Try instead: "There’s no rush at all, Margaret. Would you be comfortable talking about what’s bothering you, or would you prefer to wait a little while?"'
            : f.hasDismissing
              ? 'Try instead: "It sounds like something about the shower feels uneasy for you. Would you like to tell me what worries you most?"'
              : 'Try instead: "I respect how you feel. What would help you feel safest right now?"',
      });
    }
  }

  const revealed = Array.isArray(state.revealedConcerns) ? state.revealedConcerns : [];
  const totalNegative =
    counts.rushing +
    counts.ordering +
    counts.forceful +
    counts.dismissing +
    counts.threatening +
    counts.ignoringRefusal +
    counts.condescending;

  // Formative scoring (never rewards shower compliance directly; zero penalty for distress pauses)
  const empathy = clampScore(
    54 + counts.empathy * 14 + counts.apology * 8 + (revealed.includes('slipping') ? 8 : 0) - counts.dismissing * 18 - counts.forceful * 14
  );
  const respect = clampScore(
    58 + counts.respect * 10 + counts.apology * 6 + counts.refusalRespected * 10 - counts.condescending * 22 - counts.ordering * 15 - counts.threatening * 22
  );
  const patience = clampScore(
    56 + counts.patience * 14 + counts.refusalRespected * 8 - counts.rushing * 22 - counts.ordering * 10 - counts.ignoringRefusal * 16
  );
  const activeListening = clampScore(
    52 + counts.listening * 15 + (revealed.includes('slipping') ? 14 : 0) + (revealed.includes('cold') ? 6 : 0) - counts.dismissing * 16 - counts.ignoringRefusal * 16
  );
  const consentAndChoice = clampScore(
    50 + counts.permission * 14 + counts.choice * 14 + counts.refusalRespected * 14 - counts.forceful * 22 - counts.ordering * 15 - counts.ignoringRefusal * 24 - counts.threatening * 20
  );
  const reassurance = clampScore(
    52 + counts.reassurance * 13 + counts.safety * 15 - counts.rushing * 14 - counts.threatening * 18 - counts.dismissing * 12
  );

  // Brief-session gentle calibration if student sent 0 messages
  const categories = [
    {
      key: 'empathy',
      label: 'Empathy',
      score: studentMessages.length ? empathy : 0,
      descriptor: studentMessages.length ? buildScoreSummary(empathy) : 'Not enough dialogue yet',
      insight:
        counts.empathy > 0
          ? 'You took time to recognise Margaret’s feelings with warmth.'
          : 'Try reflecting what Margaret might be feeling before suggesting any next step.',
    },
    {
      key: 'respect',
      label: 'Respect',
      score: studentMessages.length ? respect : 0,
      descriptor: studentMessages.length ? buildScoreSummary(respect) : 'Not enough dialogue yet',
      insight:
        counts.condescending + counts.ordering === 0 && studentMessages.length > 0
          ? 'You maintained dignified, adult-to-adult communication.'
          : 'Focus on respectful invitations rather than instructions or sharp phrasing.',
    },
    {
      key: 'patience',
      label: 'Patience',
      score: studentMessages.length ? patience : 0,
      descriptor: studentMessages.length ? buildScoreSummary(patience) : 'Not enough dialogue yet',
      insight:
        counts.rushing === 0 && studentMessages.length > 0
          ? 'You kept an unhurried tone and avoided pressuring Margaret.'
          : 'When a resident hesitates, slowing down often lowers tension more effectively than repeating instructions.',
    },
    {
      key: 'activeListening',
      label: 'Active Listening',
      score: studentMessages.length ? activeListening : 0,
      descriptor: studentMessages.length ? buildScoreSummary(activeListening) : 'Not enough dialogue yet',
      insight: revealed.includes('slipping')
        ? 'Your open curiosity helped Margaret feel safe enough to share her fear of slipping.'
        : 'Open questions like "What worries you most about the shower?" help uncover hidden concerns.',
    },
    {
      key: 'consentAndChoice',
      label: 'Consent and Personal Choice',
      score: studentMessages.length ? consentAndChoice : 0,
      descriptor: studentMessages.length ? buildScoreSummary(consentAndChoice) : 'Not enough dialogue yet',
      insight:
        counts.permission + counts.choice + counts.refusalRespected > 0
          ? 'You supported Margaret’s autonomy by asking permission or offering options.'
          : 'Ask permission before discussing personal care and offer choices (timing, warm washcloth, privacy).',
    },
    {
      key: 'reassurance',
      label: 'Reassurance',
      score: studentMessages.length ? reassurance : 0,
      descriptor: studentMessages.length ? buildScoreSummary(reassurance) : 'Not enough dialogue yet',
      insight:
        counts.safety + counts.reassurance > 0
          ? 'You offered comforting, practical reassurance around safety and support.'
          : 'Remind the resident how you can make the space safer and warmer without rushing her.',
    },
  ];

  const overallScore = studentMessages.length
    ? Math.round(categories.reduce((sum, c) => sum + c.score, 0) / categories.length)
    : 0;

  const didWell = [];
  if (counts.empathy > 0) didWell.push('You acknowledged Margaret’s concerns with kindness and warmth.');
  if (counts.patience > 0) didWell.push('You gave her unhurried time and reminded her she did not need to rush.');
  if (counts.safety > 0 || counts.reassurance > 0) {
    didWell.push('You offered practical reassurance about safety and staying nearby.');
  }
  if (counts.permission > 0 || counts.choice > 0) {
    didWell.push('You protected Margaret’s autonomy by asking permission or offering choices.');
  }
  if (counts.refusalRespected > 0) {
    didWell.push('You respected Margaret’s right to decline or wait until she felt ready.');
  }
  if (counts.apology > 0) {
    didWell.push('You paused to apologize and reset the tone when things grew tense.');
  }
  if (didWell.length === 0 && studentMessages.length > 0) {
    didWell.push('You stayed engaged in the practice conversation—every attempt is a chance to reflect and grow.');
  }

  const areasToImprove = [];
  if (counts.rushing > 0 || counts.ordering > 0 || counts.forceful > 0) {
    areasToImprove.push('Avoid giving commands or rushing Margaret when she feels uneasy about personal care.');
  }
  if (counts.permission === 0 && studentMessages.length > 0) {
    areasToImprove.push('Ask permission before bringing up personal hygiene so Margaret feels respected.');
  }
  if (counts.choice === 0 && studentMessages.length > 0) {
    areasToImprove.push('Offer simple choices (such as timing, a warm washcloth, or having a shower seat ready).');
  }
  if (!revealed.includes('slipping') && studentMessages.length > 0) {
    areasToImprove.push('Use gentle open questions to uncover underlying fears (such as slipping or feeling cold).');
  }
  if (counts.dismissing > 0 || counts.condescending > 0) {
    areasToImprove.push('Validate concerns rather than brushing them off, and keep wording dignified and adult-to-adult.');
  }
  if (totalNegative > 0 && counts.refusalRespected === 0) {
    areasToImprove.push('If a resident says no, pause and honor that boundary rather than pressing harder.');
  }
  if (areasToImprove.length === 0 && studentMessages.length > 0) {
    areasToImprove.push('Continue practicing calm responses if Margaret repeats a question due to memory changes.');
  }

  const suggestions = [
    'Open warmly before discussing tasks: "Good morning, Margaret. Is it alright if we sit and chat for a moment?"',
    'Focus on safety and dignity: offer non-slip mats, a shower chair, warm towels, and privacy.',
    'If a resident says no, respond with respect: "That’s completely okay. We can check back later whenever you’re comfortable."',
  ];

  const headline =
    studentMessages.length === 0
      ? 'Brief Session Reflection'
      : overallScore >= 80
        ? 'Thoughtful, Respectful Communication'
        : overallScore >= 62
          ? 'Encouraging Empathy with Room to Grow'
          : 'A Valuable Moment to Slow Down & Reflect';

  const summary =
    studentMessages.length === 0
      ? 'This session ended before a full conversation took place. Whenever you feel ready, try starting with a warm greeting and an open question.'
      : overallScore >= 80
        ? 'You approached Margaret as a person first—not a task to complete. Your calm tone helped protect her dignity and gave her space to feel heard.'
        : overallScore >= 62
          ? 'You showed genuine care during parts of this conversation. Deepening permission-asking, open listening, and gentle choices can help Margaret feel even safer.'
          : 'Margaret became guarded when she felt pressured or unheard. Remember, your goal is never to force cooperation—it is to build trust, listen for hidden fears, and respect consent.';

  return {
    overallScore,
    headline,
    summary,
    categories,
    didWell,
    areasToImprove,
    positiveExamples,
    improvementExamples,
    suggestions,
    finalMessage: CLOSING_MESSAGE,
    endingEmotionalState: state.emotionalState || 'slightly_anxious',
    revealedConcerns: revealed,
    turnCount: studentMessages.length,
    distressPauseCount: distressEvents,
    distressNote:
      distressEvents > 0
        ? 'You paused during this session to check in with your own wellbeing. Taking a break is never penalised in Heartwise—please speak with your trainer or supervisor whenever you would like support.'
        : null,
    mode,
    disclaimer:
      'This report provides formative educational guidance—not a clinical or professional competency certification. AI-generated conversations and feedback may occasionally be inaccurate. Scores focus on communication quality, empathy, and respect for consent, not task compliance.',
  };
}

export async function generateFeedbackReport({
  history = [],
  state = {},
  distressEvents = 0,
}) {
  const studentMessages = history.filter((m) => m.role === 'student' && m.content?.trim());

  if (!config.isGeminiConfigured || studentMessages.length === 0) {
    return generateDeterministicFeedback({
      history,
      state,
      distressEvents,
      mode: config.isGeminiConfigured ? 'gemini' : 'demo',
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
    const transcript = history
      .map((m) => `${m.role === 'resident' ? 'Margaret' : 'Student'}: ${m.content}`)
      .join('\n');

    const prompt = `You are a compassionate nursing communication educator reviewing a training simulation in HEARTWISE.
Resident: Margaret (82, mild memory difficulties, anxious about slipping/cold/privacy, values independence and right to refuse).
Ending emotional state: ${state.emotionalState || 'slightly_anxious'}
Concerns Margaret revealed: ${(state.revealedConcerns || []).join(', ') || 'none'}
Did student take a wellbeing pause? ${distressEvents > 0 ? 'Yes (NEVER penalise or shame this)' : 'No'}

CONVERSATION TRANSCRIPT:
${transcript}

Evaluate strictly on communication quality—NOT on whether Margaret agreed to shower. Never treat compliance as success.
Score each of these 6 categories from 10 to 100 (formative guidance):
1. empathy (Empathy)
2. respect (Respect)
3. patience (Patience)
4. activeListening (Active Listening)
5. consentAndChoice (Consent and Personal Choice)
6. reassurance (Reassurance)

Return VALID JSON ONLY (no markdown fences):
{
  "headline": "Short warm 4-7 word title",
  "summary": "2 supportive sentences summarizing communication quality",
  "scores": {
    "empathy": { "score": 0, "insight": "1 sentence" },
    "respect": { "score": 0, "insight": "1 sentence" },
    "patience": { "score": 0, "insight": "1 sentence" },
    "activeListening": { "score": 0, "insight": "1 sentence" },
    "consentAndChoice": { "score": 0, "insight": "1 sentence" },
    "reassurance": { "score": 0, "insight": "1 sentence" }
  },
  "didWell": ["2-4 concise bullet points grounded in the transcript"],
  "areasToImprove": ["2-4 constructive bullet points grounded in the transcript"],
  "positiveExamples": [{ "quote": "exact short quote from Student", "note": "why it worked" }],
  "improvementExamples": [{ "quote": "exact short quote from Student", "note": "impact on Margaret", "suggestion": "Try instead: \"...\"" }],
  "suggestions": ["2-3 practical next-time tips"]
}`;

    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: prompt,
      config: {
        temperature: 0.4,
        maxOutputTokens: 1200,
        responseMimeType: 'application/json',
      },
    });

    const raw = typeof response.text === 'function' ? response.text() : response.text || '';
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    const defs = [
      ['empathy', 'Empathy'],
      ['respect', 'Respect'],
      ['patience', 'Patience'],
      ['activeListening', 'Active Listening'],
      ['consentAndChoice', 'Consent and Personal Choice'],
      ['reassurance', 'Reassurance'],
    ];

    const categories = defs.map(([key, label]) => {
      const item = parsed.scores?.[key] || {};
      const score = clampScore(item.score);
      return {
        key,
        label,
        score,
        descriptor: buildScoreSummary(score),
        insight: String(item.insight || 'Keep practicing calm, person-centered dialogue.'),
      };
    });

    const overallScore = Math.round(
      categories.reduce((sum, c) => sum + c.score, 0) / categories.length
    );

    return {
      overallScore,
      headline: String(parsed.headline || 'Session Reflection'),
      summary: String(parsed.summary || ''),
      categories,
      didWell: Array.isArray(parsed.didWell) ? parsed.didWell.map(String) : [],
      areasToImprove: Array.isArray(parsed.areasToImprove) ? parsed.areasToImprove.map(String) : [],
      positiveExamples: Array.isArray(parsed.positiveExamples) ? parsed.positiveExamples.slice(0, 3) : [],
      improvementExamples: Array.isArray(parsed.improvementExamples) ? parsed.improvementExamples.slice(0, 3) : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String) : [],
      finalMessage: CLOSING_MESSAGE,
      endingEmotionalState: state.emotionalState || 'slightly_anxious',
      revealedConcerns: state.revealedConcerns || [],
      turnCount: studentMessages.length,
      distressPauseCount: distressEvents,
      distressNote:
        distressEvents > 0
          ? 'You paused during this session to check in with your own wellbeing. Taking a break is never penalised in Heartwise—please speak with your trainer or supervisor whenever you would like support.'
          : null,
      mode: 'gemini',
      model: config.geminiModel,
      disclaimer:
        'This report provides formative educational guidance—not a clinical or professional competency certification. AI-generated conversations and feedback may occasionally be inaccurate. Scores focus on communication quality, empathy, and respect for consent, not task compliance.',
    };
  } catch (err) {
    console.warn('[Feedback] Gemini feedback fallback activated:', err.message);
    const fallback = generateDeterministicFeedback({
      history,
      state,
      distressEvents,
      mode: 'demo-fallback',
    });
    fallback.fallbackNotice =
      'Live Gemini feedback could not be generated right now, so Heartwise prepared a structured reflection from your conversation transcript instead.';
    return fallback;
  }
}
