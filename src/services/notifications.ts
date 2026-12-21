import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { MILESTONES, computeProgress } from '../domain/progress';
import { DAY } from '../domain/time';
import type { Profile, Slip, Trigger } from '../domain/types';
import type { Settings } from '../store/useApp';

/**
 * Local notifications, all scheduled on the phone (SPEC section 11).
 * At most three repeating ones a day: the morning line plus up to two
 * craving nudges, all outside quiet hours. Milestones and the 3-day
 * check-in are one-off.
 */

const CHANNEL = 'nimbi';

/** Usual time each trigger hits (hour, minute). Stress and boredom default to mid-afternoon. */
const TRIGGER_TIMES: Record<Trigger, [number, number]> = {
  waking: [7, 30],
  driving: [8, 30],
  meals: [13, 0],
  work: [15, 0],
  stress: [15, 0],
  boredom: [16, 0],
  drinking: [21, 0],
};

export const supported = Platform.OS !== 'web';

let handlerSet = false;
export function setupNotifications() {
  if (!supported || handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Nimbi',
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

export async function requestPermission(): Promise<boolean> {
  if (!supported) return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const next = await Notifications.requestPermissionsAsync();
    return next.granted;
  } catch {
    return false;
  }
}

function inQuietHours(hour: number, s: Settings): boolean {
  const { quietStartHour: a, quietEndHour: b } = s;
  return a < b ? hour >= a && hour < b : hour >= a || hour < b;
}

/** The two craving nudges: 10 minutes before the user's usual craving times. */
export function nudgeTimes(triggers: Trigger[], s: Settings): { hour: number; minute: number; trigger: Trigger }[] {
  const seen = new Set<string>();
  const out: { hour: number; minute: number; trigger: Trigger }[] = [];
  for (const t of triggers) {
    const [h, m] = TRIGGER_TIMES[t];
    const total = h * 60 + m - 10;
    const hour = Math.floor(total / 60);
    const minute = total % 60;
    const key = `${hour}:${minute}`;
    if (seen.has(key) || inQuietHours(hour, s)) continue;
    seen.add(key);
    out.push({ hour, minute, trigger: t });
  }
  return out.sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute)).slice(0, 2);
}

const NUDGE_LINES: Record<Trigger, string> = {
  waking: "Morning cravings incoming. Let's breathe through the first one together.",
  driving: 'Driving soon? Craving might tag along. I brought breathing.',
  meals: 'After-lunch craving usually shows up about now. Want to beat it together?',
  work: 'Work-break craving in 10 minutes. We can take it on together.',
  stress: 'Heads-up: your 3 pm craving is close. Want to beat it together?',
  boredom: 'Boredom craving coming. Pop some bubbles with me instead?',
  drinking: 'Evening drinks can bring cravings. I am one tap away.',
};

export async function rescheduleAll(args: {
  profile: Profile;
  slips: Slip[];
  settings: Settings;
  buddyName: string;
  now?: number;
}): Promise<void> {
  if (!supported) return;
  const { profile, slips, settings, buddyName } = args;
  const now = args.now ?? Date.now();
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const perm = await Notifications.getPermissionsAsync();
    if (!settings.notifications || !perm.granted) return;

    const content = (body: string, data: Record<string, string> = {}) => ({
      title: buddyName,
      body,
      data,
      ...(Platform.OS === 'android' ? { channelId: CHANNEL } : {}),
    });

    // 1. Morning line.
    await Notifications.scheduleNotificationAsync({
      content: content("New day, same plan. Your quests are ready, and so am I.", { url: '/home' }),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.morningHour,
        minute: settings.morningMinute,
        channelId: CHANNEL,
      },
    });

    // 2. Craving nudges.
    if (settings.cravingNudges) {
      for (const n of nudgeTimes(profile.triggers, settings)) {
        await Notifications.scheduleNotificationAsync({
          content: content(NUDGE_LINES[n.trigger], { url: '/craving' }),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: n.hour,
            minute: n.minute,
            channelId: CHANNEL,
          },
        });
      }
    }

    // 3. Upcoming milestones (one-off).
    const p = computeProgress(profile, slips, now);
    const upcoming = MILESTONES.filter((m) => p.streakStart + m.ms > now).slice(0, 3);
    for (const m of upcoming) {
      const at = new Date(p.streakStart + m.ms);
      if (inQuietHours(at.getHours(), settings)) at.setHours(settings.quietEndHour + 2, 0, 0, 0);
      if (at.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        content: content(`${m.label} nicotine-free! I got fluffier. Come see.`, { url: '/home' }),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
      });
    }

    // 4. Gentle check-in if the app isn't opened for 3 days.
    const later = new Date(now + 3 * DAY);
    later.setHours(18, 0, 0, 0);
    await Notifications.scheduleNotificationAsync({
      content: content("Haven't seen you in a few days. No pressure, I'm still here.", { url: '/home' }),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: later, channelId: CHANNEL },
    });
  } catch {
    // Scheduling failures should never break the app.
  }
}
