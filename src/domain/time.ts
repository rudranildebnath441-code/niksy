export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Local calendar day key, YYYY-MM-DD. */
export function dayKey(d: Date | number | string): string {
  const x = new Date(d);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
}

export function startOfDay(d: Date | number): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date | number, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export type Elapsed = { days: number; hours: number; minutes: number; seconds: number; totalMs: number };

export function splitDuration(ms: number): Elapsed {
  const t = Math.max(0, ms);
  const s = Math.floor(t / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    totalMs: t,
  };
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
