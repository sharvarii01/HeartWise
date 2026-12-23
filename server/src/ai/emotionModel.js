export const EMOTIONAL_STATES = {
  comfortable: {
    id: 'comfortable',
    label: 'Comfortable',
    tone: 'calm',
    summary: 'Margaret feels at ease and willing to share her thoughts with you.',
    ringColor: '#6F8F7D',
    badgeBg: '#E7EFEA',
    badgeText: '#2F4E3D',
  },
  reassured: {
    id: 'reassured',
    label: 'Reassured',
    tone: 'warm',
    summary: 'She feels heard and trusts that you will respect her pace and comfort.',
    ringColor: '#5B8A72',
    badgeBg: '#DFEDE5',
    badgeText: '#264636',
  },
  slightly_anxious: {
    id: 'slightly_anxious',
    label: 'Slightly Anxious',
    tone: 'gentle',
    summary: 'She seems a little uneasy and prefers unhurried, reassuring conversation.',
    ringColor: '#8D84A8',
    badgeBg: '#EFEBF5',
    badgeText: '#4B4363',
  },
  hesitant: {
    id: 'hesitant',
    label: 'Hesitant',
    tone: 'cautious',
    summary: 'She is still deciding whether she feels safe talking about personal care.',
    ringColor: '#9A8C78',
    badgeBg: '#F2ECE3',
    badgeText: '#574B3B',
  },
  worried: {
    id: 'worried',
    label: 'Worried',
    tone: 'concerned',
    summary: 'Something about the shower is troubling her—listening gently can help her open up.',
    ringColor: '#B58B59',
    badgeBg: '#F9F0E3',
    badgeText: '#6A4D27',
  },
  irritated: {
    id: 'irritated',
    label: 'Irritated',
    tone: 'tense',
    summary: 'She feels pressured or brushed aside. Slowing down and apologizing may help.',
    ringColor: '#B87A62',
    badgeBg: '#F7EAE4',
    badgeText: '#6E3C2A',
  },
  defensive: {
    id: 'defensive',
    label: 'Defensive',
    tone: 'guarded',
    summary: 'She is protecting her independence after feeling rushed or spoken to harshly.',
    ringColor: '#AE685B',
    badgeBg: '#F5E4E0',
    badgeText: '#692E24',
  },
  withdrawn: {
    id: 'withdrawn',
    label: 'Withdrawn',
    tone: 'closed',
    summary: 'She has stepped back from the conversation. Respecting her space is essential.',
    ringColor: '#7E7D86',
    badgeBg: '#ECEBEF',
    badgeText: '#43424A',
  },
};

export function normalizeEmotion(state) {
  if (!state || typeof state !== 'string') return 'slightly_anxious';
  const key = state.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (EMOTIONAL_STATES[key]) return key;
  if (key.includes('reassur') || key.includes('safe') || key.includes('trust')) return 'reassured';
  if (key.includes('comfort') || key.includes('calm') || key.includes('warm') || key.includes('open')) return 'comfortable';
  if (key.includes('anxi') || key.includes('nervous') || key.includes('uneas')) return 'slightly_anxious';
  if (key.includes('hesit') || key.includes('uncert') || key.includes('shy')) return 'hesitant';
  if (key.includes('worr') || key.includes('fear') || key.includes('afraid') || key.includes('scared')) return 'worried';
  if (key.includes('irrit') || key.includes('annoy') || key.includes('frustrat')) return 'irritated';
  if (key.includes('defens') || key.includes('upset') || key.includes('angry')) return 'defensive';
  if (key.includes('withdraw') || key.includes('shut') || key.includes('quiet') || key.includes('closed')) return 'withdrawn';
  return 'slightly_anxious';
}

export function clampTrust(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 38;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function estimatePauseMs(reply = '', emotionalState = 'slightly_anxious') {
  const base =
    emotionalState === 'withdrawn' || emotionalState === 'worried'
      ? 1650
      : emotionalState === 'defensive' || emotionalState === 'irritated'
        ? 1100
        : 1300;
  const hasEllipsis = reply.includes('...') || reply.includes('…');
  const lengthFactor = Math.min(reply.length * 6, 650);
  return Math.min(2600, base + (hasEllipsis ? 350 : 0) + lengthFactor);
}

export function derivePaceLabel(trust, rushStrikes = 0) {
  if (rushStrikes >= 2 || trust < 25) return 'Feeling Pressured';
  if (trust >= 70) return 'Strong Trust & Comfort';
  if (trust >= 50) return 'Building Trust';
  if (trust >= 35) return 'Taking Things Slowly';
  return 'Guarded';
}
