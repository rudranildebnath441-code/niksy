import { DAY } from './time';
import type { Slip } from './types';

export type BuddyMood = 'smoggy' | 'okay' | 'happy' | 'joy' | 'nervous' | 'cloudy';

/** Growth stage 0..7 at 1 day, 3 days, 1 week, 2 weeks, 1 month, 3 months, 6 months, 1 year. */
const STAGES = [1, 3, 7, 14, 30, 90, 182, 365].map((d) => d * DAY);

export function buddyStage(streakMs: number): number {
  return STAGES.filter((s) => streakMs >= s).length;
}

export function buddyMood(streakMs: number, slips: Slip[], now: number, beforeQuit: boolean): BuddyMood {
  const recentSlip = slips.some((s) => {
    const t = new Date(s.at).getTime();
    return t <= now && now - t < DAY;
  });
  if (recentSlip) return 'cloudy';
  if (beforeQuit) return 'okay';
  if (streakMs < DAY) return 'smoggy';
  if (streakMs < 3 * DAY) return 'okay';
  return 'happy';
}

export const MOOD_LINES: Record<BuddyMood, string[]> = {
  smoggy: ["Still a bit smoggy in here. We've got this.", 'Day one energy. One craving at a time.'],
  okay: ['The air is clearing. I can feel it.', "Look at us. Doing the thing."],
  happy: ['I feel so fluffy today!', 'Fresh air suits us.', "You're doing amazing. Seriously."],
  joy: ['WOO! Look at you go!', 'Best. Human. Ever.'],
  nervous: ["Eek, a craving. Let's breathe together.", "It's okay. It'll peak and pass."],
  cloudy: ["A little cloudy today. That's okay, we keep going.", 'One slip is part of quitting. I am still here.'],
};

export function moodLine(mood: BuddyMood, seed: number): string {
  const lines = MOOD_LINES[mood];
  return lines[Math.abs(seed) % lines.length];
}

/** Body colour by mood (clay tones; never red). */
export function buddyColors(mood: BuddyMood, stage: number): { body: string; shade: string; cheek: string } {
  if (mood === 'smoggy') return { body: '#C9C3D3', shade: '#9C95AB', cheek: '#D9C2CC' };
  if (mood === 'cloudy') return { body: '#D7D0F0', shade: '#ABA1D6', cheek: '#E6C8DC' };
  const bright = Math.min(1, stage / 6);
  // From soft grey-white to bright white with a mint shade as Nimbi grows.
  const body = bright > 0.5 ? '#FFFFFF' : '#F4F4FA';
  const shade = bright > 0.3 ? '#BFE9DB' : '#CFD3E3';
  return { body, shade, cheek: '#FFB59A' };
}

/** Simple SVG of Nimbi, used by the Android widget. */
export function buddySvg(mood: BuddyMood, stage: number, size = 120): string {
  const { body, shade, cheek } = buddyColors(mood, stage);
  const happy = mood === 'happy' || mood === 'joy';
  const eyes = happy
    ? '<path d="M44 58 q6 -7 12 0" stroke="#1C2340" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 58 q6 -7 12 0" stroke="#1C2340" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'smoggy'
      ? '<path d="M44 58 h12" stroke="#1C2340" stroke-width="4" stroke-linecap="round"/><path d="M68 58 h12" stroke="#1C2340" stroke-width="4" stroke-linecap="round"/>'
      : '<circle cx="50" cy="57" r="5" fill="#1C2340"/><circle cx="74" cy="57" r="5" fill="#1C2340"/>';
  const mouth = happy
    ? '<path d="M54 68 q8 9 16 0" stroke="#1C2340" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'cloudy' || mood === 'smoggy'
      ? '<path d="M56 72 q6 -4 12 0" stroke="#1C2340" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      : '<path d="M56 69 q6 5 12 0" stroke="#1C2340" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 124 110">
<g fill="${shade}"><circle cx="34" cy="68" r="26"/><circle cx="62" cy="50" r="34"/><circle cx="92" cy="66" r="26"/><rect x="30" y="62" width="66" height="34" rx="17"/></g>
<g fill="${body}"><circle cx="32" cy="64" r="24"/><circle cx="60" cy="46" r="32"/><circle cx="90" cy="62" r="24"/><rect x="28" y="58" width="64" height="32" rx="16"/></g>
<circle cx="40" cy="68" r="6" fill="${cheek}" opacity="0.7"/><circle cx="84" cy="68" r="6" fill="${cheek}" opacity="0.7"/>
${eyes}${mouth}</svg>`;
}
