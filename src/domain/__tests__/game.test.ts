import { claimHourly, comboBonus, levelInfo, questsForDay, xpForLevel } from '../game';
import { HOUR } from '../time';
import { taperAllowance } from '../taper';

describe('hourly coins', () => {
  it('pays whole hours once', () => {
    const r = claimHourly(0, 1000, 1000 + 3.5 * HOUR);
    expect(r.coins).toBe(3);
    const again = claimHourly(r.paidUntil, 1000, 1000 + 3.9 * HOUR);
    expect(again.coins).toBe(0);
    const later = claimHourly(r.paidUntil, 1000, 1000 + 4 * HOUR);
    expect(later.coins).toBe(1);
  });
  it('starts again from a new streak', () => {
    const r = claimHourly(100 * HOUR, 200 * HOUR, 202 * HOUR);
    expect(r.coins).toBe(2);
  });
});

describe('levels', () => {
  it('thresholds', () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 50, 150, 300, 500]);
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(49).level).toBe(1);
    expect(levelInfo(50).level).toBe(2);
    expect(levelInfo(100).progress).toBeCloseTo(0.5);
  });
  it('combo bonus caps at 5', () => {
    expect([1, 2, 3, 10].map(comboBonus)).toEqual([0, 1, 2, 5]);
  });
});

describe('quests', () => {
  it('three different quests, stable for a day', () => {
    const a = questsForDay('2026-12-21');
    expect(a).toHaveLength(3);
    expect(new Set(a.map((q) => q.id)).size).toBe(3);
    expect(questsForDay('2026-12-21')).toEqual(a);
  });
});

describe('taper', () => {
  const profile = { createdAt: '2026-06-01T10:00:00', quitDate: '2026-06-15T10:00:00' };
  it('shrinks from the baseline to zero on quit day', () => {
    expect(taperAllowance(profile, 14, new Date('2026-06-01T12:00:00').getTime())).toBe(14);
    expect(taperAllowance(profile, 14, new Date('2026-06-08T12:00:00').getTime())).toBe(7);
    expect(taperAllowance(profile, 14, new Date('2026-06-14T12:00:00').getTime())).toBe(1);
    expect(taperAllowance(profile, 14, new Date('2026-06-15T12:00:00').getTime())).toBe(0);
  });
});
