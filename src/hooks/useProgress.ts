import { useMemo } from 'react';

import { buddyMood, buddyStage } from '../domain/buddy';
import { computeProgress } from '../domain/progress';
import { DAY } from '../domain/time';
import { clarityForDays } from '../components/SkyBackground';
import { useApp } from '../store/useApp';
import { useNow } from './useNow';

/** Live progress for the current profile. */
export function useProgress(intervalMs = 1000) {
  const now = useNow(intervalMs);
  const profile = useApp((s) => s.profile);
  const slips = useApp((s) => s.slips);
  return useMemo(() => {
    if (!profile) return null;
    const p = computeProgress(profile, slips, now);
    return {
      ...p,
      now,
      profile,
      mood: buddyMood(p.streakMs, slips, now, p.beforeQuit),
      stage: buddyStage(p.streakMs),
      clarity: clarityForDays(p.streakMs / DAY),
    };
  }, [profile, slips, now]);
}
