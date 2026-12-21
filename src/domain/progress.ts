import { DAY, dayKey } from './time';
import type { Product, Profile, Slip } from './types';

export type Milestone = { id: string; ms: number; label: string; short: string };

export const MILESTONES: Milestone[] = [
  { id: '1d', ms: 1 * DAY, label: '1 day', short: '1d' },
  { id: '3d', ms: 3 * DAY, label: '3 days', short: '3d' },
  { id: '1w', ms: 7 * DAY, label: '1 week', short: '1w' },
  { id: '2w', ms: 14 * DAY, label: '2 weeks', short: '2w' },
  { id: '1m', ms: 30 * DAY, label: '1 month', short: '1m' },
  { id: '90d', ms: 90 * DAY, label: '90 days', short: '90d' },
  { id: '6m', ms: 182 * DAY, label: '6 months', short: '6m' },
  { id: '1y', ms: 365 * DAY, label: '1 year', short: '1y' },
];

/** Units per day for each product (cigarettes are entered per day, others per week). */
export function unitsPerDay(profile: Pick<Profile, 'amounts'>, product: Product): number {
  const a = profile.amounts[product] ?? 0;
  return product === 'cigarettes' ? a : a / 7;
}

export const UNIT_NAMES: Record<Product, { one: string; many: string }> = {
  vape: { one: 'pod', many: 'pods' },
  pouches: { one: 'can', many: 'cans' },
  cigarettes: { one: 'cigarette', many: 'cigarettes' },
};

export type Progress = {
  beforeQuit: boolean;
  msToQuit: number;
  /** Time since the quit date, ignoring slips. */
  elapsedMs: number;
  /** Current streak (since quit date or last unshielded slip). */
  streakMs: number;
  streakStart: number;
  bestStreakMs: number;
  /** Elapsed minus one day for each distinct slip day. Never reset. */
  nicotineFreeMs: number;
  nicotineFreeDays: number;
  moneySaved: number;
  unitsNotUsed: { product: Product; count: number }[];
  next: Milestone | null;
  prev: Milestone | null;
  /** 0..1 progress from previous milestone to next. */
  ringProgress: number;
  /** Milestones reached at least once (best streak). */
  reached: Milestone[];
};

export function computeProgress(profile: Profile, slips: Slip[], now: number): Progress {
  const quit = new Date(profile.quitDate).getTime();
  const beforeQuit = now < quit;
  const elapsedMs = Math.max(0, now - quit);

  const relevant = slips
    .filter((s) => new Date(s.at).getTime() >= quit && new Date(s.at).getTime() <= now)
    .sort((a, b) => a.at.localeCompare(b.at));
  const slipDays = new Set(relevant.map((s) => s.day)).size;
  const nicotineFreeMs = Math.max(0, elapsedMs - slipDays * DAY);
  const nicotineFreeDaysFloat = nicotineFreeMs / DAY;

  // Streak segments split by unshielded slips.
  let segStart = quit;
  let best = 0;
  for (const s of relevant) {
    if (s.shielded) continue;
    const t = new Date(s.at).getTime();
    best = Math.max(best, t - segStart);
    segStart = t;
  }
  const streakStart = beforeQuit ? quit : segStart;
  const streakMs = beforeQuit ? 0 : now - segStart;
  best = Math.max(best, streakMs);

  const dailyCost = profile.weeklyCost / 7;
  const moneySaved = Math.max(0, nicotineFreeDaysFloat * dailyCost);

  const unitsNotUsed = profile.products.map((product) => ({
    product,
    count: Math.floor(unitsPerDay(profile, product) * nicotineFreeDaysFloat),
  }));

  const nextIdx = MILESTONES.findIndex((m) => m.ms > streakMs);
  const next = nextIdx === -1 ? null : MILESTONES[nextIdx];
  const prev = nextIdx === -1 ? MILESTONES[MILESTONES.length - 1] : nextIdx > 0 ? MILESTONES[nextIdx - 1] : null;
  const from = prev?.ms ?? 0;
  const ringProgress = next ? Math.min(1, Math.max(0, (streakMs - from) / (next.ms - from))) : 1;

  return {
    beforeQuit,
    msToQuit: Math.max(0, quit - now),
    elapsedMs,
    streakMs,
    streakStart,
    bestStreakMs: best,
    nicotineFreeMs,
    nicotineFreeDays: Math.floor(nicotineFreeDaysFloat),
    moneySaved,
    unitsNotUsed,
    next,
    prev,
    ringProgress,
    reached: MILESTONES.filter((m) => best >= m.ms),
  };
}

/** Money you'll save in a year at current spending. */
export function yearlySavings(weeklyCost: number): number {
  return (weeklyCost * 365) / 7;
}

/** Make a slip record. */
export function makeSlip(at: number, shielded: boolean): Slip {
  return { at: new Date(at).toISOString(), day: dayKey(at), shielded };
}

export function formatMoney(amount: number, currency: string, opts: { cents?: boolean } = {}): string {
  const cents = opts.cents ?? amount < 100;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(cents ? 2 : 0)}`;
  }
}

export function currencySymbol(currency: string): string {
  try {
    const parts = new Intl.NumberFormat(undefined, { style: 'currency', currency }).formatToParts(0);
    return parts.find((p) => p.type === 'currency')?.value ?? currency;
  } catch {
    return currency;
  }
}
