jest.mock('../storage', () => {
  const m = new Map<string, string>();
  return {
    mmkvStorage: {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    },
  };
});

import { coinBalance, SHIELD_PRICE } from '../../domain/game';
import { HOUR } from '../../domain/time';
import { useApp } from '../useApp';

const T0 = new Date('2026-06-01T09:00:00').getTime();

beforeEach(() => {
  useApp.getState().resetAll();
  useApp.getState().completeOnboarding({
    products: ['pouches'],
    amounts: { pouches: 5 },
    weeklyCost: 35,
    currency: 'GBP',
    years: '3to5',
    triggers: ['stress'],
    reasons: ['money'],
    method: 'stop',
    taperWeeks: 2,
    taperBaseline: 10,
    quitDate: new Date(T0).toISOString(),
    createdAt: new Date(T0).toISOString(),
  });
});

test('check-in pays once per day', () => {
  const s = useApp.getState();
  s.logCheckIn({ mood: 4, cravings: 'some', used: false }, T0 + HOUR);
  s.logCheckIn({ mood: 5, cravings: 'none', used: false }, T0 + 2 * HOUR);
  expect(useApp.getState().checkIns).toHaveLength(1);
  expect(useApp.getState().checkIns[0].mood).toBe(5);
  expect(coinBalance(useApp.getState().coins)).toBe(3);
});

test('cravings build a combo that a slip resets', () => {
  const s = useApp.getState();
  expect(s.logCraving({ strength: 3, trigger: 'stress', tool: 'breathe' }, T0 + HOUR)).toBe(5);
  expect(s.logCraving({ strength: 3, trigger: 'stress', tool: 'breathe' }, T0 + 2 * HOUR)).toBe(6);
  s.logSlip(false, T0 + 3 * HOUR);
  expect(s.logCraving({ strength: 3, trigger: 'stress', tool: 'breathe' }, T0 + 4 * HOUR)).toBe(5);
});

test('hourly coins, shield purchase and shielded slip', () => {
  const s = useApp.getState();
  expect(s.claimHourlyCoins(T0 + 130 * HOUR)).toBe(130);
  expect(s.buyShield(T0 + 130 * HOUR)).toBe(true);
  expect(useApp.getState().shields).toBe(1);
  expect(coinBalance(useApp.getState().coins)).toBe(130 - SHIELD_PRICE);
  s.logSlip(true, T0 + 131 * HOUR);
  expect(useApp.getState().shields).toBe(0);
  expect(useApp.getState().slips[0].shielded).toBe(true);
  // Streak kept: hourly coins continue from where they were paid.
  expect(s.claimHourlyCoins(T0 + 133 * HOUR)).toBe(3);
});

test('unshielded slip restarts hourly coins', () => {
  const s = useApp.getState();
  s.claimHourlyCoins(T0 + 10 * HOUR);
  s.logSlip(false, T0 + 10.5 * HOUR);
  expect(s.claimHourlyCoins(T0 + 11 * HOUR)).toBe(0);
  expect(s.claimHourlyCoins(T0 + 11.5 * HOUR)).toBe(1);
});

test('chest opens only when all three quests are done', () => {
  const s = useApp.getState();
  const { questsForDay } = require('../../domain/game');
  const { dayKey } = require('../../domain/time');
  const quests = questsForDay(dayKey(T0));
  expect(s.openChest(T0)).toBe(false);
  quests.forEach((q: { id: string }) => s.toggleQuest(q.id, T0));
  expect(s.openChest(T0)).toBe(true);
  expect(s.openChest(T0)).toBe(false);
  expect(coinBalance(useApp.getState().coins)).toBe(15 + 25);
});
