import { HOUR, dayKey } from './time';
import type { CoinEvent, Craving, Slip } from './types';

export const REWARDS = {
  craving: 5,
  checkin: 3,
  quest: 5,
  chest: 25,
  milestone: 20,
  hourly: 1,
} as const;

export const SHIELD_PRICE = 120;
export const MAX_SHIELDS = 3;

export function coinBalance(events: CoinEvent[]): number {
  return events.reduce((sum, e) => sum + e.amount, 0);
}

/** Lifetime coins earned (spending doesn't lower XP). */
export function xp(events: CoinEvent[]): number {
  return events.reduce((sum, e) => sum + Math.max(0, e.amount), 0);
}

/** XP needed to reach a level: L1 0, L2 50, L3 150, L4 300, L5 500 ... */
export function xpForLevel(level: number): number {
  return 25 * level * (level - 1);
}

export function levelInfo(totalXp: number): { level: number; into: number; needed: number; progress: number } {
  let level = 1;
  while (totalXp >= xpForLevel(level + 1)) level++;
  const base = xpForLevel(level);
  const needed = xpForLevel(level + 1) - base;
  const into = totalXp - base;
  return { level, into, needed, progress: into / needed };
}

/**
 * Hourly coins: one per nicotine-free hour of the current streak not yet paid.
 * Returns the coins to add and the new "paid until" time.
 */
export function claimHourly(
  paidUntil: number,
  streakStart: number,
  now: number,
): { coins: number; paidUntil: number } {
  const from = Math.max(paidUntil, streakStart);
  if (now <= from) return { coins: 0, paidUntil: Math.max(paidUntil, from) };
  const hours = Math.floor((now - from) / HOUR);
  return { coins: hours * REWARDS.hourly, paidUntil: from + hours * HOUR };
}

/** Cravings beaten in a row since the last slip, including this one. */
export function comboCount(cravings: Craving[], slips: Slip[]): number {
  const lastSlip = slips.reduce((m, s) => (s.at > m ? s.at : m), '');
  return cravings.filter((c) => c.at > lastSlip).length;
}

/** Combo bonus for the nth craving in a row: +0, +1, ... capped at +5. */
export function comboBonus(combo: number): number {
  return Math.min(5, Math.max(0, combo - 1));
}

export type Quest = { id: string; title: string; detail: string; emoji: string };

export const QUEST_POOL: Quest[] = [
  { id: 'walk', title: '5-minute walk', detail: 'Step outside and move for five minutes.', emoji: '🚶' },
  { id: 'water', title: 'Water for a craving', detail: 'Drink a full glass of water when a craving hits.', emoji: '💧' },
  { id: 'friend', title: 'Message a friend', detail: 'Tell someone how today is going.', emoji: '💬' },
  { id: 'breathe', title: 'One calm breath session', detail: 'Do the 60-second breathing, even without a craving.', emoji: '🌬️' },
  { id: 'snack', title: 'Crunchy snack swap', detail: 'Keep carrots, nuts or gum within reach.', emoji: '🥕' },
  { id: 'stretch', title: 'Stretch for 2 minutes', detail: 'Neck, shoulders, back. Slowly.', emoji: '🧘' },
  { id: 'reason', title: 'Reread your reasons', detail: 'Open your plan and read why you started.', emoji: '💚' },
  { id: 'trigger', title: 'Dodge one trigger', detail: 'Change one routine that usually means nicotine.', emoji: '🔀' },
  { id: 'sleep', title: 'Screens off 30 min early', detail: 'Better sleep means fewer cravings tomorrow.', emoji: '🌙' },
  { id: 'money', title: 'Check your money jar', detail: 'See how much you have saved so far.', emoji: '🫙' },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Three quests for a given day, the same all day. */
export function questsForDay(day: string): Quest[] {
  const picked: Quest[] = [];
  let seed = hash(day);
  const pool = [...QUEST_POOL];
  while (picked.length < 3 && pool.length) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0;
    picked.push(pool.splice(seed % pool.length, 1)[0]);
  }
  return picked;
}

export function todayKey(now: number): string {
  return dayKey(now);
}
