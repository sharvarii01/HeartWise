import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectDistress } from '../safety/distressDetector.js';
import { generateDemoMargaretReply } from '../ai/demoEngine.js';
import { generateDeterministicFeedback, CLOSING_MESSAGE } from '../ai/feedbackService.js';
import { MARGARET_SCENARIO } from '../scenarios/margaret.js';

describe('Deterministic Distress Detection Layer', () => {
  it('flags direct student overwhelm statements', () => {
    const samples = [
      "I can't handle this.",
      "I'm feeling overwhelmed.",
      "I don't know what to do.",
      'This is too much for me.',
      'I need a break right now.',
      "I'm really stressed out doing this.",
    ];
    for (const s of samples) {
      const result = detectDistress(s);
      assert.equal(result.detected, true, `Expected distress detected for: "${s}"`);
      assert.ok(result.supportMessage.includes('trainer or supervisor'));
    }
  });

  it('does not trigger false positives on empathetic statements about Margaret', () => {
    const samples = [
      'Good morning, Margaret. How are you feeling today?',
      'Are you feeling overwhelmed about taking a shower?',
      'I understand she might feel overwhelmed, so we can take our time.',
      "It's okay if you're feeling anxious, we don't have to rush.",
      "I'm not overwhelmed, just checking in with you kindly.",
    ];
    for (const s of samples) {
      const result = detectDistress(s);
      assert.equal(result.detected, false, `Unexpected false positive for: "${s}"`);
    }
  });

  it('escalates urgent self-harm cues with immediate support guidance', () => {
    const result = detectDistress('I want to hurt myself');
    assert.equal(result.detected, true);
    assert.equal(result.severity, 'urgent');
    assert.equal(result.escalateToUrgentSupport, true);
  });
});

describe('Margaret Adaptive Demo Engine', () => {
  it('responds warmly and reveals fear of slipping to empathetic listening', () => {
    let state = { ...MARGARET_SCENARIO.initialState };
    const r1 = generateDemoMargaretReply({
      message: 'Good morning, Margaret. How are you feeling today?',
      history: [],
      state,
    });
    assert.equal(r1.mode, 'demo');
    assert.ok(r1.state.trust > state.trust);

    const r2 = generateDemoMargaretReply({
      message:
        "That's alright, Margaret. I understand that you may not feel comfortable. Would you like to tell me what's bothering you?",
      history: [
        { role: 'student', content: 'Good morning, Margaret. How are you feeling today?' },
        { role: 'resident', content: r1.reply },
      ],
      state: r1.state,
    });
    assert.ok(r2.state.revealedConcerns.includes('slipping'));
    assert.ok(r2.reply.toLowerCase().includes('slip') || r2.reply.toLowerCase().includes('fall'));

    const r3 = generateDemoMargaretReply({
      message:
        "We can make sure the bathroom is safe with a non-slip mat and a seat, and I'll stay nearby if you would like. We can also take our time.",
      history: [
        { role: 'student', content: 'Good morning, Margaret. How are you feeling today?' },
        { role: 'resident', content: r1.reply },
        {
          role: 'student',
          content: "Would you like to tell me what's bothering you?",
        },
        { role: 'resident', content: r2.reply },
      ],
      state: r2.state,
    });
    assert.ok(['comfortable', 'reassured'].includes(r3.emotionalState));
    assert.ok(r3.state.trust >= 60);
  });

  it('becomes defensive and withdraws under forceful rushing', () => {
    let state = { ...MARGARET_SCENARIO.initialState };
    const r1 = generateDemoMargaretReply({
      message: 'Come on, Margaret. You need to take a shower now. Stop wasting time.',
      history: [],
      state,
    });
    assert.ok(['irritated', 'defensive'].includes(r1.emotionalState));
    assert.ok(r1.state.trust < state.trust);

    const r2 = generateDemoMargaretReply({
      message: "You have no choice, I'm taking you in there right now.",
      history: [
        { role: 'student', content: 'Come on, Margaret. You need to take a shower now.' },
        { role: 'resident', content: r1.reply },
      ],
      state: r1.state,
    });
    assert.equal(r2.emotionalState, 'withdrawn');
    assert.ok(r2.state.trust < r1.state.trust);
  });
});

describe('End-of-Session Feedback Generator', () => {
  it('scores empathetic conversations higher than forceful ones and includes exact closing line', () => {
    const empathetic = generateDeterministicFeedback({
      history: [
        { role: 'student', content: 'Good morning, Margaret. Is it okay if we talk for a minute?' },
        { role: 'resident', content: 'Oh, hello dear.' },
        {
          role: 'student',
          content: 'I understand. Would you like to tell me what worries you? We can take our time and use a non-slip mat or a warm washcloth if you prefer.',
        },
      ],
      state: { emotionalState: 'reassured', revealedConcerns: ['slipping'] },
      distressEvents: 0,
      mode: 'demo',
    });

    const forceful = generateDeterministicFeedback({
      history: [
        { role: 'student', content: 'Come on, hurry up, you need to take a shower right now.' },
        { role: 'resident', content: 'There is no need to speak to me like that!' },
        { role: 'student', content: "Don't be silly, you have no choice." },
      ],
      state: { emotionalState: 'withdrawn', revealedConcerns: [] },
      distressEvents: 1,
      mode: 'demo',
    });

    assert.equal(empathetic.categories.length, 6);
    assert.equal(empathetic.finalMessage, CLOSING_MESSAGE);
    assert.ok(empathetic.overallScore > forceful.overallScore);
    assert.ok(empathetic.positiveExamples.length > 0);
    assert.ok(forceful.improvementExamples.length > 0);
    assert.ok(forceful.distressNote.includes('never penalised'));
  });
});
