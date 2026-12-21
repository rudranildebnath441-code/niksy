export type Product = 'vape' | 'pouches' | 'cigarettes';
export type QuitMethod = 'stop' | 'taper';

export type Trigger =
  | 'waking'
  | 'meals'
  | 'driving'
  | 'stress'
  | 'drinking'
  | 'boredom'
  | 'work';

export type Reason = 'money' | 'health' | 'fitness' | 'family' | 'freedom' | 'taste';

export type UsageYears = 'lt1' | '1to3' | '3to5' | '5plus';

/** Everything the onboarding quiz collects. */
export type Profile = {
  products: Product[];
  /** Units per week for vape (pods/disposables) and pouches (cans); per DAY for cigarettes. */
  amounts: Partial<Record<Product, number>>;
  weeklyCost: number;
  currency: string;
  years: UsageYears;
  triggers: Trigger[];
  reasons: Reason[];
  method: QuitMethod;
  /** Taper length in weeks (2–4), only for method 'taper'. */
  taperWeeks: number;
  /** Times a day they use now, the cut-down starting point. */
  taperBaseline: number;
  /** ISO timestamp. Start of the nicotine-free period. */
  quitDate: string;
  /** ISO timestamp when onboarding started, used as the taper start. */
  createdAt: string;
};

export type Mood = 1 | 2 | 3 | 4 | 5;

export type CheckIn = {
  /** Local day key, YYYY-MM-DD. */
  day: string;
  at: string;
  mood: Mood;
  cravings: 'none' | 'some' | 'lots';
  used: boolean;
};

export type Slip = {
  at: string;
  /** Local day key of the slip. */
  day: string;
  shielded: boolean;
};

export type Craving = {
  at: string;
  strength: 1 | 2 | 3 | 4 | 5;
  trigger: Trigger | 'other';
  tool: CravingTool;
};

export type CravingTool = 'breathe' | 'surf' | 'bubbles' | 'reasons';

/** A use logged during cut-down mode. */
export type TaperUse = { at: string; day: string };

export type MoneyGoal = { name: string; price: number };

export type CoinEvent = {
  at: string;
  amount: number;
  reason: 'craving' | 'checkin' | 'quest' | 'chest' | 'hourly' | 'milestone' | 'shield' | 'combo';
};
