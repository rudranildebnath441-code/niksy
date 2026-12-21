import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../../components/AppText';
import { Confetti } from '../../components/art/Confetti';
import { Island } from '../../components/art/Island';
import { MilestoneRing } from '../../components/art/MilestoneRing';
import { MoneyJar } from '../../components/art/MoneyJar';
import { Nimbi } from '../../components/art/Nimbi';
import { ClayButton, ClayCoin } from '../../components/Clay';
import { GlassPanel } from '../../components/GlassPanel';
import { Icon } from '../../components/Icon';
import { Pill, Screen, SectionTitle, Toast } from '../../components/ui';
import { moodLine } from '../../domain/buddy';
import { coinBalance, levelInfo, questsForDay, xp } from '../../domain/game';
import { UNIT_NAMES, computeProgress, formatMoney } from '../../domain/progress';
import { daysUntil, taperAllowance, usesToday } from '../../domain/taper';
import { dayKey, pad2, splitDuration } from '../../domain/time';
import { useProgress } from '../../hooks/useProgress';
import { useApp } from '../../store/useApp';
import { tapLight } from '../../theme/haptics';
import { palette } from '../../theme/tokens';

const MOOD_EMOJI = ['', '😣', '😕', '😐', '🙂', '😄'];

export default function Home() {
  const p = useProgress();
  const insets = useSafeAreaInsets();
  const s = useApp();
  const [hop, setHop] = useState(0);
  const [lineSeed, setLineSeed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [party, setParty] = useState(0);

  // Pay hourly coins and show milestone celebrations whenever Home is focused.
  useFocusEffect(
    useCallback(() => {
      const st = useApp.getState();
      const coins = st.claimHourlyCoins();
      if (coins > 0) setToast(`+${coins} breath coins while you were away`);
      if (st.profile) {
        const pr = computeProgress(st.profile, st.slips, Date.now());
        // Celebrate only the highest new milestone; earlier ones are banked quietly.
        const fresh = pr.reached.filter((m) => !st.celebrated.includes(m.id));
        if (fresh.length) {
          const top = fresh[fresh.length - 1];
          fresh.slice(0, -1).forEach((m) => st.markCelebrated(m.id));
          setTimeout(() => router.push({ pathname: '/milestone', params: { id: top.id } }), 500);
        }
      }
    }, []),
  );

  const today = p ? dayKey(p.now) : '';
  const quests = useMemo(() => questsForDay(today), [today]);
  if (!p) return null;

  const balance = coinBalance(s.coins);
  const lvl = levelInfo(xp(s.coins));
  const t = splitDuration(p.beforeQuit ? p.msToQuit : p.streakMs);
  const checkIn = s.checkIns.find((c) => c.day === today);
  const done = s.questsDone[today] ?? [];
  const chestReady = quests.every((q) => done.includes(q.id)) && !s.chestsOpened.includes(today);
  const chestOpened = s.chestsOpened.includes(today);
  const goal = s.goal;
  const jarFill = goal ? p.moneySaved / goal.price : Math.min(1, p.moneySaved / Math.max(1, p.profile.weeklyCost * 4));
  const tapering = p.profile.method === 'taper' && p.beforeQuit;
  const units = p.unitsNotUsed.filter((u) => u.count > 0);

  return (
    <>
      <Screen clarity={p.clarity} bottomInset={190}>
        {/* Top bar */}
        <View style={styles.topRow}>
          <View>
            <AppText variant="label" muted>
              {greeting()}
            </AppText>
            <AppText variant="title">{p.beforeQuit ? 'Getting ready' : `Day ${t.days + 1}`}</AppText>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => router.push('/progress')} accessibilityLabel={`${balance} breath coins`}>
              <Pill>
                <ClayCoin size={20} />
                <AppText variant="bodyStrong" numeric testID="coin-balance">
                  {balance}
                </AppText>
              </Pill>
            </Pressable>
            <Pill color={palette.lavender}>
              <AppText variant="bodyStrong" color={palette.ink}>
                Lv {lvl.level}
              </AppText>
            </Pill>
          </View>
        </View>

        {/* Timer header */}
        <GlassPanel readable>
          <AppText variant="label" muted>
            {p.beforeQuit ? 'QUIT DAY IN' : 'NICOTINE-FREE FOR'}
          </AppText>
          <View style={styles.timerRow}>
            <TimerUnit value={t.days} unit={t.days === 1 ? 'day' : 'days'} />
            <TimerUnit value={pad2(t.hours)} unit="hrs" />
            <TimerUnit value={pad2(t.minutes)} unit="min" />
            <TimerUnit value={pad2(t.seconds)} unit="sec" />
          </View>
          <View style={styles.statsRow}>
            <AppText variant="bodyStrong" numeric testID="money-saved">
              💸 {formatMoney(p.moneySaved, p.profile.currency)} saved
            </AppText>
            {units.length ? (
              <AppText variant="bodyStrong" numeric muted>
                {units.map((u) => `${u.count} ${u.count === 1 ? UNIT_NAMES[u.product].one : UNIT_NAMES[u.product].many}`).join(' · ')} not used
              </AppText>
            ) : null}
          </View>
        </GlassPanel>

        {/* Cut-down mode */}
        {tapering ? <TaperCard /> : null}

        {/* Nimbi on the island + money jar */}
        <View style={styles.stage}>
          <Animated.View entering={FadeIn.delay(150)} style={styles.bubble}>
            <AppText variant="bodyStrong" color={palette.ink} align="center">
              {moodLine(p.mood, lineSeed + p.stage)}
            </AppText>
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${s.buddyName}, your buddy`}
            onPress={() => {
              tapLight();
              setHop((h) => h + 1);
              setLineSeed((x) => x + 1);
            }}
            style={{ alignItems: 'center' }}
          >
            <Nimbi mood={p.mood} stage={p.stage} size={200} hop={hop} />
            <View style={{ marginTop: -46 }}>
              <Island width={260} stage={p.stage} />
            </View>
          </Pressable>
          <Pressable style={styles.jar} onPress={() => router.push('/goal')} accessibilityRole="button" accessibilityLabel="Money jar">
            <MoneyJar fill={jarFill} size={92} />
            <AppText variant="label" align="center" numeric>
              {goal ? `${Math.min(100, Math.round(jarFill * 100))}% to ${goal.name}` : 'Set a goal'}
            </AppText>
          </Pressable>
        </View>

        {/* Milestone ring */}
        <GlassPanel blur={false} readable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <MilestoneRing progress={p.ringProgress} size={96} stroke={11}>
              <AppText variant="heading" numeric>
                {Math.round(p.ringProgress * 100)}%
              </AppText>
            </MilestoneRing>
            <View style={{ flex: 1 }}>
              <AppText variant="label" muted>
                NEXT MILESTONE
              </AppText>
              <AppText variant="title">{p.next ? p.next.label : 'All done!'}</AppText>
              <AppText variant="body" muted>
                {p.next
                  ? p.beforeQuit
                    ? 'Starts on quit day'
                    : `in ${humanize(p.next.ms - p.streakMs)}`
                  : 'You reached every milestone. Legend.'}
              </AppText>
            </View>
          </View>
        </GlassPanel>

        {/* Check-in */}
        <SectionTitle>Today</SectionTitle>
        <Pressable onPress={() => router.push('/checkin')} accessibilityRole="button" accessibilityLabel="Daily check-in">
          <GlassPanel blur={false} readable>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <AppText variant="title">{checkIn ? MOOD_EMOJI[checkIn.mood] : '📝'}</AppText>
              <View style={{ flex: 1 }}>
                <AppText variant="heading">{checkIn ? 'Checked in today' : 'Daily check-in'}</AppText>
                <AppText variant="body" muted>
                  {checkIn
                    ? checkIn.used
                      ? 'Slip logged. Tomorrow is a fresh start.'
                      : 'Nicotine-free today. Nice.'
                    : '20 seconds · +3 coins'}
                </AppText>
              </View>
              <Icon name="chevron" size={20} />
            </View>
          </GlassPanel>
        </Pressable>

        {/* Quests */}
        <GlassPanel blur={false} readable>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText variant="heading">Daily quests</AppText>
            <AppText variant="label" muted numeric>
              {done.filter((d) => quests.some((q) => q.id === d)).length}/3
            </AppText>
          </View>
          <View style={{ gap: 10, marginTop: 12 }}>
            {quests.map((q) => {
              const isDone = done.includes(q.id);
              return (
                <Pressable
                  key={q.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isDone }}
                  onPress={() => {
                    if (isDone) return;
                    tapLight();
                    s.toggleQuest(q.id);
                    setToast('+5 coins');
                  }}
                  style={styles.quest}
                >
                  <View style={[styles.check, isDone && { backgroundColor: palette.mint }]}>
                    {isDone ? <Icon name="check" size={16} color={palette.ink} strokeWidth={3} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyStrong" style={isDone ? { textDecorationLine: 'line-through', opacity: 0.6 } : undefined}>
                      {q.emoji} {q.title}
                    </AppText>
                    <AppText variant="label" muted>
                      {q.detail}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
          {chestReady ? (
            <Animated.View entering={ZoomIn.springify()}>
              <ClayButton
                label="🎁 Open treasure chest"
                color={palette.sunny}
                style={{ marginTop: 14 }}
                onPress={() => {
                  if (s.openChest()) {
                    setParty((x) => x + 1);
                    setToast('+25 coins from the chest!');
                  }
                }}
              />
            </Animated.View>
          ) : chestOpened ? (
            <AppText variant="label" muted align="center" style={{ marginTop: 12 }}>
              Chest opened. New quests tomorrow.
            </AppText>
          ) : null}
        </GlassPanel>

        {/* Reasons */}
        <Animated.View entering={FadeInDown.delay(100)}>
          <GlassPanel blur={false} readable>
            <AppText variant="label" muted>
              YOUR WHY
            </AppText>
            <AppText variant="heading" style={{ marginTop: 4 }}>
              {p.profile.reasons.map((r) => reasonEmoji(r)).join('  ')}
            </AppText>
          </GlassPanel>
        </Animated.View>
      </Screen>

      {/* Craving button, always in reach */}
      <View pointerEvents="box-none" style={[styles.fab, { bottom: Math.max(insets.bottom, 12) + 84 }]}>
        <ClayButton label="I'm craving" size="lg" glow onPress={() => router.push('/craving')} accessibilityHint="Opens the craving space" />
      </View>

      <Confetti fire={party} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

function TaperCard() {
  const s = useApp();
  const p = s.profile!;
  const now = Date.now();
  const allowance = taperAllowance(p, p.taperBaseline, now);
  const used = usesToday(s.taperUses, now);
  const over = used > allowance;
  return (
    <GlassPanel blur={false} readable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <AppText variant="label" muted>
            CUT-DOWN MODE · {daysUntil(p.quitDate, now)} DAYS TO GO
          </AppText>
          <AppText variant="title" numeric testID="taper-count">
            {used} / {allowance} today
          </AppText>
        </View>
        <ClayButton label="+ Log" color={palette.lavender} onPress={() => s.logTaperUse()} />
      </View>
      <View style={styles.taperTrack}>
        <View style={[styles.taperFill, { width: `${Math.min(100, (used / Math.max(1, allowance)) * 100)}%`, backgroundColor: over ? palette.lavender : palette.mint }]} />
      </View>
      <AppText variant="body" muted>
        {over
          ? "A bit over today. That's okay. Tomorrow's allowance is still the plan."
          : `Your allowance shrinks a little each day until it reaches zero on quit day.`}
      </AppText>
      {used > 0 ? (
        <Pressable onPress={() => s.undoTaperUse()} hitSlop={8}>
          <AppText variant="label" muted style={{ textDecorationLine: 'underline', marginTop: 6 }}>
            Undo last
          </AppText>
        </Pressable>
      ) : null}
    </GlassPanel>
  );
}

function TimerUnit({ value, unit }: { value: number | string; unit: string }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 64 }}>
      <AppText variant="hero" numeric style={{ fontSize: 42, lineHeight: 48 }}>
        {value}
      </AppText>
      <AppText variant="label" muted>
        {unit}
      </AppText>
    </View>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'GOOD MORNING' : h < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
}

function humanize(ms: number): string {
  const t = splitDuration(ms);
  if (t.days > 0) return `${t.days}d ${t.hours}h`;
  if (t.hours > 0) return `${t.hours}h ${t.minutes}m`;
  return `${t.minutes}m`;
}

function reasonEmoji(r: string): string {
  const map: Record<string, string> = { money: '💸 Money', health: '🫁 Health', fitness: '🏃 Fitness', family: '💞 Family', freedom: '🕊️ Freedom', taste: '🍓 Taste' };
  return map[r] ?? r;
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  statsRow: { gap: 2 },
  stage: { alignItems: 'center', marginTop: 4 },
  bubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: 280,
    marginBottom: -6,
    boxShadow: '3px 6px 14px rgba(28,35,64,0.15), inset 2px 2px 4px rgba(255,255,255,0.8)',
  },
  jar: { position: 'absolute', right: 0, bottom: 10, alignItems: 'center', width: 100 },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(28,35,64,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  taperTrack: { height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.5)', overflow: 'hidden', marginVertical: 10 },
  taperFill: { height: '100%', borderRadius: 6 },
});

