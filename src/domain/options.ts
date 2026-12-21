import type { Product, Reason, Trigger, UsageYears } from './types';

export const PRODUCT_OPTIONS: { id: Product; label: string; emoji: string; unitQ: string; per: 'week' | 'day'; def: number; max: number }[] = [
  { id: 'vape', label: 'Vape', emoji: '💨', unitQ: 'Pods or disposables a week', per: 'week', def: 3, max: 50 },
  { id: 'pouches', label: 'Pouches', emoji: '🫧', unitQ: 'Cans of pouches a week', per: 'week', def: 3, max: 50 },
  { id: 'cigarettes', label: 'Cigarettes', emoji: '🚬', unitQ: 'Cigarettes a day', per: 'day', def: 10, max: 80 },
];

export const YEARS_OPTIONS: { id: UsageYears; label: string }[] = [
  { id: 'lt1', label: 'Less than a year' },
  { id: '1to3', label: '1 to 3 years' },
  { id: '3to5', label: '3 to 5 years' },
  { id: '5plus', label: 'More than 5 years' },
];

export const TRIGGER_OPTIONS: { id: Trigger; label: string; emoji: string }[] = [
  { id: 'waking', label: 'Waking up', emoji: '🌅' },
  { id: 'meals', label: 'After meals', emoji: '🍽️' },
  { id: 'driving', label: 'Driving', emoji: '🚗' },
  { id: 'stress', label: 'Stress', emoji: '😮‍💨' },
  { id: 'drinking', label: 'Drinking', emoji: '🍻' },
  { id: 'boredom', label: 'Boredom', emoji: '🥱' },
  { id: 'work', label: 'Work breaks', emoji: '💼' },
];

export const REASON_OPTIONS: { id: Reason; label: string; emoji: string }[] = [
  { id: 'money', label: 'Money', emoji: '💸' },
  { id: 'health', label: 'Health', emoji: '🫁' },
  { id: 'fitness', label: 'Fitness', emoji: '🏃' },
  { id: 'family', label: 'Partner or family', emoji: '💞' },
  { id: 'freedom', label: 'Feeling free', emoji: '🕊️' },
  { id: 'taste', label: 'Taste and smell', emoji: '🍓' },
];

export const CURRENCIES = ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'INR', 'NZD', 'SEK', 'CHF'];

const REGION_CURRENCY: Record<string, string> = {
  US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', IN: 'INR', SE: 'SEK', CH: 'CHF',
  IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', FI: 'EUR', PT: 'EUR',
};

/** Best guess from the device locale (e.g. en-GB → GBP). */
export function guessCurrency(): string {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? '';
    const region = locale.split(/[-_]/)[1]?.toUpperCase() ?? '';
    return REGION_CURRENCY[region] ?? 'USD';
  } catch {
    return 'USD';
  }
}

export function triggerLabel(id: Trigger | 'other'): string {
  return id === 'other' ? 'Something else' : (TRIGGER_OPTIONS.find((t) => t.id === id)?.label ?? id);
}

export function reasonLabel(id: Reason): string {
  return REASON_OPTIONS.find((r) => r.id === id)?.label ?? id;
}
