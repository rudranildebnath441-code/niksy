import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '../../components/AppText';
import { AreaChart, Bars, HBars } from '../../components/Charts';
import { ClayButton, ClayCoin, ClaySurface } from '../../components/Clay';
import { GlassPanel } from '../../components/GlassPanel';
import { Icon } from '../../components/Icon';
import { Screen, SectionTitle, Toast } from '../../components/ui';
import { MAX_SHIELDS, SHIELD_PRICE, coinBalance, levelInfo, xp } from '../../domain/game';
import { triggerLabel } from '../../domain/options';
import { MILESTONES, computeProgress, formatMoney } from '../../domain/progress';
import { DAY } from '../../domain/time';
import { useProgress } from '../../hooks/useProgress';
import { useApp } from '../../store/useApp';
import { palette } from '../../theme/tokens';

export default function Progress() {
  const p = useProgress(60_000);
  const s = useApp();
  const { width } = useWindowDimensions();
  const [toast, setToast] = useState<string | null>(null);
  const chartW = Math.min(width, 560) - 36 - 40;

  const savings = useMemo(() => {
    if (!p) return [];
    const quit = new Date(p.profile.quitDate).getTime();
    const days = Math.max(1, Math.min(60, Math.ceil((p.now - quit) / DAY)));
    return Array.from({ length: days + 1 }, (_, i) => {
      const at = Math.min(p.now, quit + i * DAY);
      return computeProgress(p.profile, s.slips, at).moneySaved;
    });
  }, [p, s.slips]);

  const byHour = useMemo(() => {
    const bins = new Array(12).fill(0) as number[]; // 2-hour bins
    for (const c of s.cravings) bins[Math.floor(new Date(c.at).getHours() / 2)]++;
    return bins;
  }, [s.cravings]);

  const byTrigger = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of s.cravings) m.set(c.trigger, (m.get(c.trigger) ?? 0) + 1);
    return [...m.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([k, v]) => ({ label: triggerLabel(k as never), value: v }));
  }, [s.cravings]);

  if (!p) return null;
  const balance = coinBalance(s.coins);
  const lvl = levelInfo(xp(s.coins));
  const avg = s.cravings.length ? s.cravings.reduce((a, c) => a + c.strength, 0) / s.cravings.length : 0;
  const bestHourBin = byHour.indexOf(Math.max(...byHour));

  return (
    <>
      <Screen clarity={p.clarity} bottomInset={120}>
        <AppText variant="title">Progress</AppText>

        {/* Headline numbers */}
        <View style={styles.tiles}>
          <Tile value={formatMoney(p.moneySaved, p.profile.currency, { cents: false })} label="saved" />
          <Tile value={String(p.nicotineFreeDays)} label="nicotine-free days" />
          <Tile value={String(s.cravings.length)} label="cravings beaten" />
        </View>

        {/* Level + coins + shields */}
        <GlassPanel readable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <ClaySurface color={palette.lavender} radius={24} style={styles.level}>
              <AppText variant="label" color={palette.ink}>
                LEVEL
              </AppText>
              <AppText variant="title" color={palette.ink} numeric>
                {lvl.level}
              </AppText>
            </ClaySurface>
            <View style={{ flex: 1, gap: 6 }}>
              <AppText variant="bodyStrong" numeric>
                {lvl.into} / {lvl.needed} XP to level {lvl.level + 1}
              </AppText>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(lvl.progress * 100)}%` }]} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ClayCoin size={22} />
                <AppText variant="bodyStrong" numeric>
                  {balance} breath coins
                </AppText>
              </View>
            </View>
          </View>
        </GlassPanel>

        <GlassPanel blur={false} readable>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">Streak shields</AppText>
              <AppText variant="body" muted>
                A shield keeps your streak going through one slip. Totals always keep counting.
              </AppText>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginVertical: 12 }}>
            {Array.from({ length: MAX_SHIELDS }, (_, i) => (
              <View key={i} style={[styles.shield, i < s.shields ? { backgroundColor: palette.sky } : null]}>
                <Icon name="shield" size={22} color={i < s.shields ? palette.ink : undefined} />
              </View>
            ))}
          </View>
          <ClayButton
            label={s.shields >= MAX_SHIELDS ? 'Shields full' : `Buy a shield · ${SHIELD_PRICE} coins`}
            color={palette.sky}
            onPress={() => {
              if (s.shields >= MAX_SHIELDS) return;
              if (s.buyShield()) setToast('Shield ready. Your streak is protected.');
              else setToast(`You need ${SHIELD_PRICE - balance} more coins.`);
            }}
          />
        </GlassPanel>

        <SectionTitle>Money saved</SectionTitle>
        <GlassPanel blur={false} readable>
          <AreaChart
            values={savings}
            width={chartW}
            startLabel="Quit day"
            endLabel={`${formatMoney(p.moneySaved, p.profile.currency)} today`}
            a11y={`Money saved has grown to ${formatMoney(p.moneySaved, p.profile.currency)} since your quit day.`}
          />
        </GlassPanel>

        <SectionTitle>Your craving pattern</SectionTitle>
        {s.cravings.length === 0 ? (
          <GlassPanel blur={false} readable>
            <AppText variant="body" muted>
              Beat a craving with the craving button and your pattern shows up here: when they hit and what sets them off.
            </AppText>
          </GlassPanel>
        ) : (
          <>
            <GlassPanel blur={false} readable>
              <AppText variant="heading">By time of day</AppText>
              <AppText variant="body" muted style={{ marginBottom: 8 }}>
                Most often between {bestHourBin * 2}:00 and {bestHourBin * 2 + 2}:00. Average strength {avg.toFixed(1)} of 5.
              </AppText>
              <Bars
                values={byHour}
                labels={['12am', '6am', '12pm', '6pm', '12am']}
                width={chartW}
                a11y={`Cravings by time of day, in two-hour blocks: ${byHour.join(', ')}.`}
              />
            </GlassPanel>
            <GlassPanel blur={false} readable>
              <AppText variant="heading" style={{ marginBottom: 10 }}>
                What sets them off
              </AppText>
              <HBars rows={byTrigger} width={chartW} a11y={byTrigger.map((r) => `${r.label}: ${r.value}`).join(', ')} />
            </GlassPanel>
          </>
        )}

        <SectionTitle>Badges</SectionTitle>
        <View style={styles.badges}>
          {MILESTONES.map((m) => {
            const got = p.reached.some((r) => r.id === m.id);
            return (
              <Pressable
                key={m.id}
                disabled={!got}
                onPress={() => router.push({ pathname: '/milestone', params: { id: m.id, replay: '1' } })}
                accessibilityLabel={`${m.label} badge${got ? '' : ', locked'}`}
                style={{ alignItems: 'center', width: 76, gap: 6 }}
              >
                {got ? (
                  <ClaySurface color={palette.sunny} radius={36} style={styles.badge}>
                    <AppText variant="heading" color={palette.ink}>
                      {m.short}
                    </AppText>
                  </ClaySurface>
                ) : (
                  <View style={[styles.badge, styles.badgeLocked]}>
                    <AppText variant="heading" muted>
                      {m.short}
                    </AppText>
                  </View>
                )}
                <AppText variant="label" muted align="center">
                  {m.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Screen>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <GlassPanel blur={false} readable padding={14} style={{ flex: 1 }}>
      <AppText
        variant="title"
        numeric
        align="center"
        numberOfLines={1}
        style={value.length > 5 ? { fontSize: value.length > 7 ? 18 : 22, lineHeight: 30 } : undefined}
      >
        {value}
      </AppText>
      <AppText variant="label" muted align="center">
        {label}
      </AppText>
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 10 },
  level: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  track: { height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.5)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: palette.lavender, borderRadius: 5 },
  shield: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(142,201,255,0.6)',
    borderStyle: 'dashed',
  },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  badge: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32 },
  badgeLocked: { borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(120,120,150,0.5)' },
});
