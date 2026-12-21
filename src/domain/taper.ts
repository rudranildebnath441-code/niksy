import { DAY, dayKey, startOfDay } from './time';
import type { Profile, TaperUse } from './types';

/**
 * Cut-down mode: a daily allowance that shrinks in a straight line from the
 * starting amount to zero on the quit date.
 */
export function taperAllowance(profile: Pick<Profile, 'createdAt' | 'quitDate'>, baseline: number, now: number): number {
  const start = startOfDay(new Date(profile.createdAt)).getTime();
  const quit = startOfDay(new Date(profile.quitDate)).getTime();
  const today = startOfDay(now).getTime();
  if (today >= quit) return 0;
  const totalDays = Math.max(1, Math.round((quit - start) / DAY));
  const dayIndex = Math.max(0, Math.round((today - start) / DAY));
  const left = 1 - dayIndex / totalDays;
  return Math.max(1, Math.ceil(baseline * left));
}

export function usesToday(uses: TaperUse[], now: number): number {
  const k = dayKey(now);
  return uses.filter((u) => u.day === k).length;
}

export function daysUntil(dateIso: string, now: number): number {
  const target = startOfDay(new Date(dateIso)).getTime();
  return Math.max(0, Math.round((target - startOfDay(now).getTime()) / DAY));
}
