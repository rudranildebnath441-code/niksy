import { computeProgress, formatMoney, makeSlip, yearlySavings } from '../progress';
import { DAY, HOUR } from '../time';
import type { Profile } from '../types';

const T0 = new Date('2026-06-01T09:00:00').getTime();

function profile(p: Partial<Profile> = {}): Profile {
  return {
    products: ['vape'],
    amounts: { vape: 7 },
    weeklyCost: 70, // $10 a day
    currency: 'USD',
    years: '1to3',
    triggers: [],
    reasons: [],
    method: 'stop',
    taperWeeks: 2,
    taperBaseline: 10,
    quitDate: new Date(T0).toISOString(),
    createdAt: new Date(T0).toISOString(),
    ...p,
  };
}

describe('computeProgress', () => {
  it('counts money and units from the quit date', () => {
    const p = computeProgress(profile(), [], T0 + 3 * DAY + 12 * HOUR);
    expect(p.moneySaved).toBeCloseTo(35);
    expect(p.nicotineFreeDays).toBe(3);
    expect(p.unitsNotUsed).toEqual([{ product: 'vape', count: 3 }]);
    expect(p.streakMs).toBe(3.5 * DAY);
  });

  it('shows a countdown before the quit date and saves nothing yet', () => {
    const p = computeProgress(profile(), [], T0 - 2 * HOUR);
    expect(p.beforeQuit).toBe(true);
    expect(p.msToQuit).toBe(2 * HOUR);
    expect(p.moneySaved).toBe(0);
    expect(p.streakMs).toBe(0);
  });

  it('a slip restarts the streak but never resets totals, minus the slip day', () => {
    const slip = makeSlip(T0 + 5 * DAY, false);
    const now = T0 + 10 * DAY;
    const p = computeProgress(profile(), [slip], now);
    expect(p.streakMs).toBe(5 * DAY);
    expect(p.nicotineFreeDays).toBe(9);
    expect(p.moneySaved).toBeCloseTo(90);
    expect(p.bestStreakMs).toBe(5 * DAY);
  });

  it('a shielded slip keeps the streak but still removes the day from totals', () => {
    const slip = makeSlip(T0 + 5 * DAY, true);
    const p = computeProgress(profile(), [slip], T0 + 10 * DAY);
    expect(p.streakMs).toBe(10 * DAY);
    expect(p.nicotineFreeDays).toBe(9);
  });

  it('two slips on the same day only cost one day', () => {
    const slips = [makeSlip(T0 + 5 * DAY, false), makeSlip(T0 + 5 * DAY + HOUR, false)];
    const p = computeProgress(profile(), slips, T0 + 10 * DAY);
    expect(p.nicotineFreeDays).toBe(9);
  });

  it('tracks milestone ring progress', () => {
    const p = computeProgress(profile(), [], T0 + 2 * DAY);
    expect(p.prev?.id).toBe('1d');
    expect(p.next?.id).toBe('3d');
    expect(p.ringProgress).toBeCloseTo(0.5);
    expect(p.reached.map((m) => m.id)).toEqual(['1d']);
  });

  it('keeps milestones reached in an earlier streak', () => {
    const slip = makeSlip(T0 + 8 * DAY, false);
    const p = computeProgress(profile(), [slip], T0 + 9 * DAY);
    expect(p.reached.map((m) => m.id)).toEqual(['1d', '3d', '1w']);
    expect(p.next?.id).toBe('3d');
  });

  it('cigarettes are counted per day', () => {
    const p = computeProgress(profile({ products: ['cigarettes'], amounts: { cigarettes: 10 } }), [], T0 + 2 * DAY);
    expect(p.unitsNotUsed[0].count).toBe(20);
  });
});

describe('money', () => {
  it('yearly savings', () => expect(yearlySavings(35)).toBeCloseTo(1825));
  it('formats currency', () => {
    expect(formatMoney(1825, 'USD')).toMatch(/1,825/);
    expect(formatMoney(4.5, 'USD')).toMatch(/4\.50/);
  });
});
