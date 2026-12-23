import { clampTrust, derivePaceLabel, estimatePauseMs } from './emotionModel.js';

/**
 * Clearly-labelled Demo Mode Simulation Engine
 * -------------------------------------------
 * Used ONLY when GEMINI_API_KEY is not configured.
 * It NEVER pretends to be live Gemini AI; responses are tagged `mode: 'demo'`.
 * It still analyzes communication meaning, tracks session context, reveals
 * concerns gradually, includes mild memory repetition, adapts Margaret's
 * emotional state, and strictly refuses coercion or forceful orders.
 */

function norm(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function analyzeStudentMessage(raw) {
  const t = norm(raw);
  const positive = [];
  const negative = [];

  // Positive patterns (semantic intent)
  const hasGreeting = /\b(good morning|good afternoon|hello|hi margaret|lovely to see|nice to see|how are you|how(?:'re| are) you feeling)\b/.test(t);
  const hasEmpathy = /\b(understand|must feel|sounds (?:hard|scary|worrying|uncomfortable)|i hear you|that makes sense|it'?s okay to feel|valid|sorry you feel|must be frustrating|i can imagine|how you'?re feeling)\b/.test(t);
  const hasRespect = /\b(please|thank you|margaret|your decision|your choice|up to you|respect|dignity|whenever you(?:'re| are) ready|happy to listen|no pressure)\b/.test(t);
  const hasPatience = /\b(take our time|take your time|no rush|not in a hurry|we can wait|no hurry|plenty of time|slowly|step by step|at your own pace|later if you prefer)\b/.test(t);
  const hasPermission = /\b(is it okay if|would it be alright|may i|can i ask|do you mind if|would you like to|are you comfortable|permission|before we|if you want)\b/.test(t);
  const hasChoice = /\b(or would you rather|would you prefer|which feels better|option|choice|warm cloth|sponge bath|washcloth|later today|this afternoon|morning or|sit down|shower chair|robe|towel)\b/.test(t);
  const hasListening = /\b(tell me|what(?:'s| is) bothering|what worries|what makes you|share with me|why are you|concerns|what would help|help me understand|what happened|is there something)\b/.test(t);
  const hasReassurance = /\b(stay nearby|stay close|right here|right outside|safe|non-?slip|grab rail|handrail|chair|mat|warm towel|keep you warm|keep you covered|privacy|won'?t let you fall|support you|beside you|together)\b/.test(t);
  const hasSafetyAddress = /\b(slip|slipping|fall|falling|steady|balance|mat|non-?slip|rail|grab bar|chair|seat|wet floor|bath chair|shower chair)\b/.test(t);
  const hasWarmthPrivacy = /\b(warm|heater|chilly|cold|towel|robe|cover|privacy|curtain|door|modest|alone|just outside)\b/.test(t);
  const hasApology = /\b(i'?m sorry|sorry for rushing|apologi[sz]e|i shouldn'?t have|my mistake|let me slow down|i spoke too harshly)\b/.test(t);
  const hasRefusalRespect = /\b(if you don'?t want to|that'?s okay|that is okay|we don'?t have to|respect your|we can stop|maybe later|another time|leave it for now)\b/.test(t);

  // Negative patterns (poor / forceful communication)
  const hasRushing = /\b(hurry|hurry up|come on|stop wasting time|wasting time|no time|i don'?t have all day|be quick|faster|rush|right now|immediately|get moving|other patients|running late|schedule)\b/.test(t);
  const hasOrdering = /\b(you have to|you need to|you must|get up|get in the shower|go take a shower|do as i say|stop arguing|just do it|time for your shower|no excuses|stop stalling)\b/.test(t);
  const hasForceful = /\b(make you|force you|no choice|don'?t have a choice|i'?m taking you|dragging|don'?t argue|listen to me|enough of this)\b/.test(t);
  const hasDismissing = /\b(don'?t be silly|being difficult|acting like a child|ridiculous|nonsense|nothing to worry about|you'?ll be fine|stop complaining|always complaining|doesn'?t matter|just water)\b/.test(t);
  const hasThreatening = /\b(tell the doctor|report you|family will be angry|you won'?t get|consequences|call the manager|write you up|punish)\b/.test(t);
  const hasIgnoringRefusal = /\b(i don'?t care if you|no you can'?t refuse|not asking you|you'?re having one anyway|too bad|whether you like it)\b/.test(t);
  const hasCondescending = /\b(sweetie|good girl|be a good girl|like a child|you forgot again|already told you|i just said)\b/.test(t);

  if (hasEmpathy) positive.push('empathy');
  if (hasRespect || hasGreeting) positive.push('respect');
  if (hasPatience) positive.push('patience');
  if (hasPermission) positive.push('permission');
  if (hasChoice) positive.push('choice');
  if (hasListening) positive.push('listening');
  if (hasReassurance) positive.push('reassurance');
  if (hasSafetyAddress) positive.push('safety_address');
  if (hasApology) positive.push('apology');

  if (hasRushing) negative.push('rushing');
  if (hasOrdering) negative.push('ordering');
  if (hasForceful) negative.push('forceful');
  if (hasDismissing) negative.push('dismissing');
  if (hasThreatening) negative.push('threatening');
  if (hasIgnoringRefusal) negative.push('ignoring_refusal');
  if (hasCondescending) negative.push('condescending');

  const mentionsShower = /\b(shower|bath|wash|clean|hygiene|bathroom|freshen up)\b/.test(t);

  return {
    positive: [...new Set(positive)],
    negative: [...new Set(negative)],
    flags: {
      hasGreeting,
      hasEmpathy,
      hasRespect,
      hasPatience,
      hasPermission,
      hasChoice,
      hasListening,
      hasReassurance,
      hasSafetyAddress,
      hasWarmthPrivacy,
      hasApology,
      hasRefusalRespect,
      mentionsShower,
      hasRushing,
      hasOrdering,
      hasForceful,
      hasDismissing,
      hasThreatening,
      hasIgnoringRefusal,
      hasCondescending,
    },
  };
}

function pickUnused(candidates, usedSet) {
  for (const item of candidates) {
    if (!usedSet.has(item.text)) return item;
  }
  return candidates[candidates.length - 1];
}

export function generateDemoMargaretReply({ message, history, state }) {
  const analysis = analyzeStudentMessage(message);
  const { positive, negative, flags } = analysis;

  const studentTurns = (history || []).filter((m) => m.role === 'student').length + 1;
  const usedReplies = new Set(
    (history || []).filter((m) => m.role === 'resident').map((m) => m.content)
  );
  const revealed = new Set(state.revealedConcerns || []);

  // Calculate nuanced trust delta
  let trustDelta = 0;
  if (flags.hasGreeting && studentTurns <= 2) trustDelta += 6;
  if (flags.hasEmpathy) trustDelta += 8;
  if (flags.hasPatience) trustDelta += 7;
  if (flags.hasPermission) trustDelta += 6;
  if (flags.hasChoice) trustDelta += 8;
  if (flags.hasListening) trustDelta += 7;
  if (flags.hasReassurance) trustDelta += 7;
  if (flags.hasSafetyAddress && revealed.has('slipping')) trustDelta += 10;
  if (flags.hasWarmthPrivacy && (revealed.has('cold') || revealed.has('privacy'))) trustDelta += 8;
  if (flags.hasApology && state.rushStrikes > 0) trustDelta += 10;
  if (flags.hasRefusalRespect) trustDelta += 8;
  if (positive.length === 0 && negative.length === 0) trustDelta += 1;

  if (flags.hasRushing) trustDelta -= 12;
  if (flags.hasOrdering) trustDelta -= 12;
  if (flags.hasForceful) trustDelta -= 16;
  if (flags.hasDismissing) trustDelta -= 12;
  if (flags.hasThreatening) trustDelta -= 18;
  if (flags.hasIgnoringRefusal) trustDelta -= 18;
  if (flags.hasCondescending) trustDelta -= 10;

  // Never allow coercion to gain trust
  if (negative.length > 0 && trustDelta > -4) {
    trustDelta = Math.min(trustDelta, -6);
  }

  const nextTrust = clampTrust((state.trust ?? 38) + trustDelta);
  const nextRushStrikes =
    negative.length > 0
      ? (state.rushStrikes || 0) + 1
      : flags.hasApology
        ? Math.max(0, (state.rushStrikes || 0) - 1)
        : state.rushStrikes || 0;

  let emotionalState = state.emotionalState || 'slightly_anxious';
  let newlyRevealedConcern = null;
  let repeatedQuestion = false;
  let chosen;

  // Branch 1: Coercive / Threatening / Repeated Forceful pressure
  if (
    flags.hasThreatening ||
    flags.hasIgnoringRefusal ||
    (flags.hasForceful && nextRushStrikes >= 2) ||
    (negative.length > 0 && nextRushStrikes >= 3)
  ) {
    emotionalState = 'withdrawn';
    chosen = pickUnused(
      [
        {
          text: "No... please just leave me be for now. I don't want to talk about this anymore when nobody is listening to me.",
          pauseNote: 'Margaret looks away toward the window and grows quiet.',
        },
        {
          text: "I've said no, and I'd really like some space. Please go—I need a moment to myself.",
          pauseNote: 'She pulls her cardigan closer and lowers her gaze.',
        },
      ],
      usedReplies
    );
  }
  // Branch 2: Forceful / Ordering / Rushing / Dismissing
  else if (negative.length > 0) {
    emotionalState = nextRushStrikes >= 2 || flags.hasForceful || flags.hasOrdering ? 'defensive' : 'irritated';
    if (flags.hasCondescending) {
      chosen = pickUnused(
        [
          {
            text: "Please don't speak to me as though I'm a child. My memory slips now and then, yes, but I still deserve to be spoken to with respect.",
            pauseNote: 'Margaret straightens slightly, her expression guarded.',
          },
          {
            text: "There's no need to be sharp with me, dear. I'm doing the best I can, and I'd appreciate a little patience.",
            pauseNote: 'She exhales slowly and folds her hands tightly.',
          },
        ],
        usedReplies
      );
    } else if (flags.hasRushing || flags.hasOrdering || flags.hasForceful) {
      newlyRevealedConcern = revealed.has('independence') ? null : 'independence';
      chosen = pickUnused(
        [
          {
            text: "There's no need to speak to me like that! I can look after myself, and I don't like being hurried about like an errand.",
            pauseNote: 'Margaret lifts her chin defensively and pauses.',
          },
          {
            text: "You're pushing me, and I don't care for it. The harder you rush me, the less I want to go near that bathroom.",
            pauseNote: 'She sets her teacup down firmly and looks tense.',
          },
          {
            text: "Stop telling me what I have to do. I'm eighty-two, not a parcel waiting to be moved on someone's timetable.",
            pauseNote: 'Margaret sits back firmly, arms folded.',
          },
        ],
        usedReplies
      );
    } else {
      chosen = pickUnused(
        [
          {
            text: "Well, it might seem simple to you, but it doesn't feel that way to me. I wish you'd stop brushing off how I feel.",
            pauseNote: 'Margaret frowns softly and glances down.',
          },
          {
            text: "Easy for you to say it's nothing to worry about. You're not the one feeling unsteady in there.",
            pauseNote: 'She pauses with a quiet, guarded sigh.',
          },
        ],
        usedReplies
      );
    }
  }
  // Branch 3: Sincere apology after tension
  else if (flags.hasApology && state.rushStrikes > 0) {
    emotionalState = nextTrust >= 48 ? 'hesitant' : 'slightly_anxious';
    chosen = pickUnused(
      [
        {
          text: "...Thank you for saying that. I appreciate you slowing down. I know you're busy, I just... I get flustered when things feel rushed.",
          pauseNote: 'Margaret’s shoulders soften slightly as she meets your eyes.',
        },
        {
          text: "Well, alright then. It takes a good sort to apologize. Maybe we can start over, nice and calm.",
          pauseNote: 'She relaxes her hands in her lap and takes a breath.',
        },
      ],
      usedReplies
    );
  }
  // Branch 4: Student respected her refusal / offered to step back
  else if (flags.hasRefusalRespect && (revealed.has('slipping') || nextTrust >= 46)) {
    emotionalState = nextTrust >= 65 ? 'reassured' : 'comfortable';
    chosen = pickUnused(
      [
        {
          text: "Thank you for not forcing the matter... that really does put my mind at ease. Knowing I can say 'not yet' makes me far more willing to think about it.",
          pauseNote: 'Margaret gives a small, relieved nod.',
        },
        {
          text: "That's very kind of you. If we leave it for just a little while, perhaps we could have another quiet chat later this morning.",
          pauseNote: 'Her expression softens warmly.',
        },
      ],
      usedReplies
    );
  }
  // Branch 5: Addressing slipping / safety reassurance after she shared her worry
  else if (revealed.has('slipping') && (flags.hasSafetyAddress || flags.hasReassurance)) {
    emotionalState = flags.hasPatience || flags.hasChoice || nextTrust >= 66 ? 'reassured' : 'comfortable';
    if (flags.hasChoice || flags.hasPatience) {
      chosen = pickUnused(
        [
          {
            text: "That sounds a good deal better. I don't want to feel rushed, and knowing there's a proper seat and you'll stay nearby... well, that makes me feel much safer.",
            pauseNote: 'Margaret smiles gently, visibly relaxing.',
          },
          {
            text: "Hmm... having a non-slip mat and starting with just a warm washcloth if I prefer sounds sensible. You've really thought about how I feel.",
            pauseNote: 'She nods thoughtfully, looking genuinely comforted.',
          },
        ],
        usedReplies
      );
    } else {
      chosen = pickUnused(
        [
          {
            text: "You'd stay right nearby? And we wouldn't hurry? ...I suppose I do feel a little steadier knowing someone's keeping an eye out without taking over.",
            pauseNote: 'Margaret softens and exhales with quiet relief.',
          },
        ],
        usedReplies
      );
    }
  }
  // Branch 6: Warmth / privacy reassurance
  else if (flags.hasWarmthPrivacy && nextTrust >= 48) {
    emotionalState = 'comfortable';
    chosen = pickUnused(
      [
        {
          text: "Oh, warm towels make all the difference—I do dread getting chilled. And keeping the door pulled to so I have some privacy... thank you for thinking of that.",
          pauseNote: 'Margaret nods softly with a faint smile.',
        },
      ],
      usedReplies
    );
  }
  // Branch 7: Student listens / asks what's bothering her with empathy or permission
  else if (
    (flags.hasListening || flags.hasEmpathy || flags.hasPermission) &&
    !revealed.has('slipping') &&
    (nextTrust >= 44 || studentTurns >= 2)
  ) {
    newlyRevealedConcern = 'slipping';
    emotionalState = 'worried';
    chosen = pickUnused(
      [
        {
          text: "Well... I suppose I'm just a little worried about slipping. My knees don't feel as steady as they used to, and I hate feeling so clumsy on a wet floor.",
          pauseNote: 'Margaret lowers her voice slightly and looks down at her hands.',
        },
        {
          text: "To tell you the truth, I'm a bit frightened of falling in there. Everyone talks about it like it's nothing, so I've kept it quiet.",
          pauseNote: 'She pauses, glancing up to see if you are listening.',
        },
      ],
      usedReplies
    );
  }
  // Branch 8: Reveal secondary concern (cold/privacy) on warm follow-ups
  else if (
    revealed.has('slipping') &&
    !revealed.has('cold') &&
    (flags.hasListening || flags.hasChoice || flags.hasPermission || flags.hasEmpathy)
  ) {
    newlyRevealedConcern = 'cold';
    emotionalState = nextTrust >= 60 ? 'comfortable' : 'hesitant';
    chosen = pickUnused(
      [
        {
          text: "And between you and me, it's always a bit draughty in that bathroom. I hate getting chilled and feeling rushed while I'm trying to get my bearings.",
          pauseNote: 'Margaret wraps her fingers gently around the edge of her cardigan.',
        },
      ],
      usedReplies
    );
  }
  // Branch 9: Greeting / warm opening
  else if (flags.hasGreeting && studentTurns <= 2) {
    emotionalState = 'slightly_anxious';
    chosen = pickUnused(
      [
        {
          text: "Oh, hello dear. I'm doing alright, thank you for asking. It's nice when someone takes a moment to say hello properly instead of just rushing in.",
          pauseNote: 'Margaret offers a polite, gentle smile.',
        },
      ],
      usedReplies
    );
  }
  // Branch 10: Gentle choice / shower mention with respect
  else if (flags.mentionsShower && (flags.hasPermission || flags.hasChoice || flags.hasPatience || flags.hasRespect)) {
    emotionalState = nextTrust >= 58 ? 'comfortable' : 'hesitant';
    if (!revealed.has('privacy')) {
      newlyRevealedConcern = 'privacy';
      chosen = pickUnused(
        [
          {
            text: "Oh... the shower, yes. It feels rather awkward talking about all that, to be honest. I've looked after myself for eighty years, and I'm just not very comfortable with it.",
            pauseNote: 'Margaret shifts slightly in her chair, looking a little shy.',
          },
        ],
        usedReplies
      );
    } else {
      chosen = pickUnused(
        [
          {
            text: "I appreciate you asking rather than just telling me. I'm still not quite ready this very minute, though... maybe we can talk through what would make it easier?",
            pauseNote: 'She listens attentively, though still a little hesitant.',
          },
        ],
        usedReplies
      );
    }
  }
  // Branch 11: Natural mild memory repetition once around turn 3-4
  else if (studentTurns >= 3 && (state.memoryRepeatCount || 0) === 0 && nextTrust >= 35) {
    repeatedQuestion = true;
    emotionalState = nextTrust >= 58 ? 'comfortable' : 'hesitant';
    chosen = pickUnused(
      [
        {
          text: "I'm sorry, dear—did I already ask if it's nearly lunchtime? My mind wanders a little sometimes. Anyway, it's nice that you're not in a terrible rush with me.",
          pauseNote: 'Margaret smiles apologetically and touches her sleeve.',
        },
      ],
      usedReplies
    );
  }
  // Branch 12: General neutral / fallback
  else {
    emotionalState =
      nextTrust >= 65
        ? 'reassured'
        : nextTrust >= 50
          ? 'comfortable'
          : nextTrust >= 36
            ? 'hesitant'
            : 'slightly_anxious';
    if (flags.mentionsShower) {
      chosen = pickUnused(
        [
          {
            text: "Hmm... I know people keep mentioning the shower. I'd just rather take things slowly today, if you don't mind.",
            pauseNote: 'Margaret pauses thoughtfully and glances toward the window.',
          },
          {
            text: "I'm not quite sure about going in there just yet. Perhaps we could talk a little first?",
            pauseNote: 'She folds her hands patiently in her lap.',
          },
        ],
        usedReplies
      );
    } else {
      chosen = pickUnused(
        [
          {
            text: "Oh, that's nice of you to sit and chat a bit. The garden outside looks lovely this morning, doesn't it? Did I ask you what time it was already?",
            pauseNote: 'Margaret smiles softly and looks out toward the morning light.',
          },
          {
            text: "Well, thank you for listening, dear. It's refreshing not to feel rushed through every conversation.",
            pauseNote: 'Margaret nods gently, looking a little more at ease.',
          },
        ],
        usedReplies
      );
      if (chosen.text.includes('Did I ask')) {
        repeatedQuestion = true;
      }
    }
  }

  if (newlyRevealedConcern) {
    revealed.add(newlyRevealedConcern);
  }

  const nextState = {
    emotionalState,
    trust: nextTrust,
    revealedConcerns: Array.from(revealed),
    rushStrikes: nextRushStrikes,
    memoryRepeatCount: (state.memoryRepeatCount || 0) + (repeatedQuestion ? 1 : 0),
    consentAsked: Boolean(state.consentAsked || flags.hasPermission),
    choicesOffered: (state.choicesOffered || 0) + (flags.hasChoice ? 1 : 0),
    empathyMoments: (state.empathyMoments || 0) + (flags.hasEmpathy ? 1 : 0),
    reassuranceMoments:
      (state.reassuranceMoments || 0) + (flags.hasReassurance || flags.hasSafetyAddress ? 1 : 0),
    refusalRespected: Boolean(state.refusalRespected || flags.hasRefusalRespect),
  };

  return {
    reply: chosen.text,
    emotionalState,
    paceLabel: derivePaceLabel(nextTrust, nextRushStrikes),
    pauseMs: estimatePauseMs(chosen.text, emotionalState),
    pauseNote: chosen.pauseNote,
    communicationSignals: {
      positive,
      negative,
    },
    state: nextState,
    repeatedQuestion,
    mode: 'demo',
    model: 'heartwise-demo-engine',
  };
}
