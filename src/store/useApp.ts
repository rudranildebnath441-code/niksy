import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MAX_SHIELDS, REWARDS, SHIELD_PRICE, claimHourly, coinBalance, comboBonus, comboCount, questsForDay } from '../domain/game';
import { computeProgress, makeSlip } from '../domain/progress';
import { dayKey } from '../domain/time';
import type {
  CheckIn,
  CoinEvent,
  Craving,
  CravingTool,
  Mood,
  MoneyGoal,
  Profile,
  Slip,
  TaperUse,
  Trigger,
} from '../domain/types';
import { mmkvStorage } from './storage';

export type ThemeSetting = 'system' | 'light' | 'dark';

export type Settings = {
  notifications: boolean;
  morningHour: number;
  morningMinute: number;
  cravingNudges: boolean;
  quietStartHour: number;
  quietEndHour: number;
  theme: ThemeSetting;
};

export type Entitlement = {
  active: boolean;
  /** 'store' = real purchase, 'preview' = local preview build without a store. */
  source: 'store' | 'preview' | null;
  plan: 'yearly' | 'monthly' | null;
};

type Data = {
  profile: Profile | null;
  entitlement: Entitlement;
  checkIns: CheckIn[];
  slips: Slip[];
  cravings: Craving[];
  taperUses: TaperUse[];
  coins: CoinEvent[];
  hourlyPaidUntil: number;
  shields: number;
  questsDone: Record<string, string[]>;
  chestsOpened: string[];
  celebrated: string[];
  goal: MoneyGoal | null;
  buddyName: string;
  settings: Settings;
  ratingAsked: boolean;
};

type Actions = {
  completeOnboarding: (p: Profile) => void;
  updateProfile: (p: Partial<Profile>) => void;
  setEntitlement: (e: Entitlement) => void;
  logCheckIn: (c: { mood: Mood; cravings: CheckIn['cravings']; used: boolean }, now?: number) => void;
  logSlip: (useShield: boolean, now?: number) => void;
  logCraving: (c: { strength: Craving['strength']; trigger: Trigger | 'other'; tool: CravingTool }, now?: number) => number;
  logTaperUse: (now?: number) => void;
  undoTaperUse: (now?: number) => void;
  claimHourlyCoins: (now?: number) => number;
  toggleQuest: (id: string, now?: number) => void;
  openChest: (now?: number) => boolean;
  buyShield: (now?: number) => boolean;
  markCelebrated: (milestoneId: string, now?: number) => void;
  setGoal: (g: MoneyGoal | null) => void;
  setBuddyName: (n: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  setRatingAsked: () => void;
  resetAll: () => void;
};

export type AppState = Data & Actions;

export const DEFAULT_SETTINGS: Settings = {
  notifications: true,
  morningHour: 8,
  morningMinute: 30,
  cravingNudges: true,
  quietStartHour: 22,
  quietEndHour: 7,
  theme: 'system',
};

const initial: Data = {
  profile: null,
  entitlement: { active: false, source: null, plan: null },
  checkIns: [],
  slips: [],
  cravings: [],
  taperUses: [],
  coins: [],
  hourlyPaidUntil: 0,
  shields: 0,
  questsDone: {},
  chestsOpened: [],
  celebrated: [],
  goal: null,
  buddyName: 'Nimbi',
  settings: DEFAULT_SETTINGS,
  ratingAsked: false,
};

const iso = (t: number) => new Date(t).toISOString();

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      const award = (amount: number, reason: CoinEvent['reason'], now: number) =>
        set((s) => ({ coins: [...s.coins, { at: iso(now), amount, reason }] }));

      return {
        ...initial,

        completeOnboarding: (profile) =>
          set({ profile, hourlyPaidUntil: new Date(profile.quitDate).getTime() }),

        updateProfile: (p) => set((s) => (s.profile ? { profile: { ...s.profile, ...p } } : {})),

        setEntitlement: (entitlement) => set({ entitlement }),

        logCheckIn: ({ mood, cravings, used }, now = Date.now()) => {
          const day = dayKey(now);
          const already = get().checkIns.some((c) => c.day === day);
          set((s) => ({
            checkIns: [...s.checkIns.filter((c) => c.day !== day), { day, at: iso(now), mood, cravings, used }],
          }));
          if (!already) award(REWARDS.checkin, 'checkin', now);
        },

        logSlip: (useShield, now = Date.now()) => {
          const s = get();
          const shielded = useShield && s.shields > 0;
          set({
            slips: [...s.slips, makeSlip(now, shielded)],
            shields: shielded ? s.shields - 1 : s.shields,
          });
          if (!shielded) {
            // Hourly coins restart with the new streak.
            set({ hourlyPaidUntil: now });
          }
        },

        logCraving: ({ strength, trigger, tool }, now = Date.now()) => {
          const craving: Craving = { at: iso(now), strength, trigger, tool };
          set((s) => ({ cravings: [...s.cravings, craving] }));
          const combo = comboCount(get().cravings, get().slips);
          const bonus = comboBonus(combo);
          award(REWARDS.craving + bonus, bonus ? 'combo' : 'craving', now);
          return REWARDS.craving + bonus;
        },

        logTaperUse: (now = Date.now()) =>
          set((s) => ({ taperUses: [...s.taperUses, { at: iso(now), day: dayKey(now) }] })),

        undoTaperUse: (now = Date.now()) =>
          set((s) => {
            const day = dayKey(now);
            const idx = s.taperUses.map((u) => u.day).lastIndexOf(day);
            if (idx < 0) return {};
            const next = [...s.taperUses];
            next.splice(idx, 1);
            return { taperUses: next };
          }),

        claimHourlyCoins: (now = Date.now()) => {
          const s = get();
          if (!s.profile) return 0;
          const p = computeProgress(s.profile, s.slips, now);
          if (p.beforeQuit) return 0;
          const r = claimHourly(s.hourlyPaidUntil, p.streakStart, now);
          set({ hourlyPaidUntil: r.paidUntil });
          if (r.coins > 0) award(r.coins, 'hourly', now);
          return r.coins;
        },

        toggleQuest: (id, now = Date.now()) => {
          const day = dayKey(now);
          const done = get().questsDone[day] ?? [];
          if (done.includes(id)) return; // quests can't be un-done once paid
          set((s) => ({ questsDone: { ...s.questsDone, [day]: [...done, id] } }));
          award(REWARDS.quest, 'quest', now);
        },

        openChest: (now = Date.now()) => {
          const day = dayKey(now);
          const s = get();
          const quests = questsForDay(day);
          const done = s.questsDone[day] ?? [];
          if (s.chestsOpened.includes(day) || !quests.every((q) => done.includes(q.id))) return false;
          set({ chestsOpened: [...s.chestsOpened, day] });
          award(REWARDS.chest, 'chest', now);
          return true;
        },

        buyShield: (now = Date.now()) => {
          const s = get();
          if (s.shields >= MAX_SHIELDS || coinBalance(s.coins) < SHIELD_PRICE) return false;
          set({ shields: s.shields + 1 });
          award(-SHIELD_PRICE, 'shield', now);
          return true;
        },

        markCelebrated: (id, now = Date.now()) => {
          if (get().celebrated.includes(id)) return;
          set((s) => ({ celebrated: [...s.celebrated, id] }));
          award(REWARDS.milestone, 'milestone', now);
        },

        setGoal: (goal) => set({ goal }),
        setBuddyName: (buddyName) => set({ buddyName: buddyName.trim().slice(0, 16) || 'Nimbi' }),
        updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
        setRatingAsked: () => set({ ratingAsked: true }),
        resetAll: () => set({ ...initial }),
      };
    },
    {
      name: 'niksy-state',
      version: 1,
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);

/** Data-only snapshot (for export). */
export function exportData(): Data {
  const { profile, entitlement, checkIns, slips, cravings, taperUses, coins, hourlyPaidUntil, shields, questsDone, chestsOpened, celebrated, goal, buddyName, settings, ratingAsked } =
    useApp.getState();
  return { profile, entitlement, checkIns, slips, cravings, taperUses, coins, hourlyPaidUntil, shields, questsDone, chestsOpened, celebrated, goal, buddyName, settings, ratingAsked };
}
