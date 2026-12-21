import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

import { buddyMood, buddySvg, buddyStage } from '../domain/buddy';
import { computeProgress, formatMoney } from '../domain/progress';
import type { Profile, Slip } from '../domain/types';

export type WidgetData = {
  profile: Profile | null;
  slips: Slip[];
  buddyName: string;
  entitled: boolean;
};

const INK = '#1C2340';

function stats(data: WidgetData, now: number) {
  if (!data.profile) return null;
  const p = computeProgress(data.profile, data.slips, now);
  const mood = buddyMood(p.streakMs, data.slips, now, p.beforeQuit);
  return {
    days: Math.floor(p.streakMs / 86_400_000),
    money: formatMoney(p.moneySaved, data.profile.currency),
    next: p.next?.label ?? 'All milestones',
    svg: buddySvg(mood, buddyStage(p.streakMs), 96),
    beforeQuit: p.beforeQuit,
  };
}

const bg = {
  backgroundGradient: { from: '#A9DBFF' as const, to: '#DDF7EE' as const, orientation: 'TOP_BOTTOM' as const },
  borderRadius: 28,
};

/** Small: Nimbi and days nicotine-free. */
export function SmallWidget({ data, now }: { data: WidgetData; now: number }) {
  const s = stats(data, now);
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{ height: 'match_parent', width: 'match_parent', alignItems: 'center', justifyContent: 'center', padding: 8, ...bg }}
    >
      {s ? <SvgWidget svg={s.svg} style={{ height: 64, width: 64 }} /> : null}
      <TextWidget text={s ? String(s.days) : '—'} style={{ fontSize: 30, fontWeight: '800', color: INK }} />
      <TextWidget
        text={s ? (s.beforeQuit ? 'quit day soon' : s.days === 1 ? 'day free' : 'days free') : 'Open Niksy'}
        style={{ fontSize: 12, color: INK }}
      />
    </FlexWidget>
  );
}

/** Medium: Nimbi, days, money saved and the next milestone. */
export function MediumWidget({ data, now }: { data: WidgetData; now: number }) {
  const s = stats(data, now);
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'row', alignItems: 'center', padding: 14, ...bg }}
    >
      {s ? <SvgWidget svg={s.svg} style={{ height: 88, width: 88 }} /> : null}
      <FlexWidget style={{ marginLeft: 12, flex: 1 }}>
        <TextWidget text={s ? `${s.days} days nicotine-free` : 'Open Niksy to start'} style={{ fontSize: 18, fontWeight: '800', color: INK }} />
        {s ? <TextWidget text={`${s.money} saved`} style={{ fontSize: 15, color: INK, marginTop: 2 }} /> : null}
        {s ? <TextWidget text={`Next: ${s.next}`} style={{ fontSize: 12, color: '#4A5070', marginTop: 4 }} /> : null}
        <TextWidget text={data.buddyName} style={{ fontSize: 11, color: '#4A5070', marginTop: 2 }} />
      </FlexWidget>
    </FlexWidget>
  );
}
