import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Backdrop } from '../components/Backdrop';
import { ClayButton, ClayChip, ClayCoin, ClayPlanPill, ClaySurface } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { clarityForDays } from '../components/SkyBackground';
import { useTheme } from '../theme/ThemeProvider';
import { palette, typeScale, type TypeVariant } from '../theme/tokens';

/**
 * Milestone 1 demo: every design-system piece on one screen.
 * Replaced by the real home screen in milestone 2.
 */

const SKY_STEPS = [
  { label: 'Quit day', days: 0 },
  { label: '1 week', days: 7 },
  { label: '1 month', days: 30 },
  { label: '1 year', days: 365 },
];

const SWATCHES: { name: string; hex: string; role: string }[] = [
  { name: 'Mint', hex: palette.mint, role: 'Fresh air' },
  { name: 'Sky blue', hex: palette.sky, role: 'Breathing' },
  { name: 'Peach', hex: palette.peach, role: 'Rewards' },
  { name: 'Lavender', hex: palette.lavender, role: 'Slips, night' },
  { name: 'Sunny', hex: palette.sunny, role: 'Coins' },
  { name: 'Ink', hex: palette.ink, role: 'Text on light' },
  { name: 'Cloud', hex: palette.cloud, role: 'Text on dark' },
];

const TRIGGERS = ['Waking up', 'After meals', 'Driving', 'Stress', 'Drinking', 'Boredom', 'Work breaks'];

function pad(n: number) {
  return n.toString().padStart(2, '0');
}

/** Demo timer: counts up from 3 days, 4 hours ago. */
function useDemoTimer() {
  const [start] = useState(() => Date.now() - (3 * 24 + 4) * 3600 * 1000 - 12 * 60 * 1000);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor((now - start) / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

export default function DesignSystemDemo() {
  const insets = useSafeAreaInsets();
  const { override, setOverride } = useTheme();
  const [skyDays, setSkyDays] = useState(7);
  const [triggers, setTriggers] = useState<string[]>(['Stress', 'After meals']);
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const t = useDemoTimer();

  const toggleTrigger = (x: string) =>
    setTriggers((cur) => (cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x]));

  return (
    <Backdrop clarity={clarityForDays(skyDays)}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 48 },
        ]}
      >
        <AppText variant="label" muted>
          MILESTONE 1 · DESIGN SYSTEM
        </AppText>
        <AppText variant="title" style={{ marginBottom: 4 }}>
          Glass, clay and sky
        </AppText>

        {/* Blur layer 1 */}
        <GlassPanel readable>
          <Section title="Theme">
            <Row>
              <ClayChip label="System" selected={override === null} onPress={() => setOverride(null)} />
              <ClayChip label="Light" selected={override === 'light'} onPress={() => setOverride('light')} />
              <ClayChip label="Dark" selected={override === 'dark'} onPress={() => setOverride('dark')} />
            </Row>
          </Section>
          <Section title="Sky clears as days add up" last>
            <Row>
              {SKY_STEPS.map((s) => (
                <ClayChip
                  key={s.label}
                  label={s.label}
                  selected={skyDays === s.days}
                  onPress={() => setSkyDays(s.days)}
                />
              ))}
            </Row>
          </Section>
        </GlassPanel>

        {/* Blur layer 2: timer header */}
        <GlassPanel readable>
          <AppText variant="label" muted>
            NICOTINE-FREE FOR
          </AppText>
          <View style={styles.timerRow}>
            <TimerUnit value={t.days} unit="days" />
            <TimerUnit value={pad(t.hours)} unit="hrs" />
            <TimerUnit value={pad(t.minutes)} unit="min" />
            <TimerUnit value={pad(t.seconds)} unit="sec" />
          </View>
          <AppText variant="bodyStrong" numeric>
            $41.60 saved · 13 pods not used
          </AppText>
        </GlassPanel>

        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <ClayButton label="I'm craving" size="lg" glow accessibilityHint="Opens the calm space" />
        </View>

        <View style={styles.pair}>
          {/* Blur layer 3 */}
          <GlassPanel style={{ flex: 1 }} padding={16}>
            <AppText variant="heading">Real blur</AppText>
            <AppText variant="body" muted>
              Android 12+, iOS, web
            </AppText>
          </GlassPanel>
          <GlassPanel style={{ flex: 1 }} padding={16} forceFallback>
            <AppText variant="heading">Fallback</AppText>
            <AppText variant="body" muted>
              Older Android: tint, no blur
            </AppText>
          </GlassPanel>
        </View>

        <GlassPanel blur={false} readable>
          <Section title="Type · Nunito">
            {(['hero', 'title', 'heading', 'bodyStrong', 'body', 'label'] as TypeVariant[]).map((v) => (
              <AppText key={v} variant={v} numeric={v === 'hero'}>
                {v === 'hero' ? '$1,825' : `${v} · ${typeScale[v].fontSize}px`}
              </AppText>
            ))}
          </Section>
          <Section title="Colours · no red anywhere" last>
            <View style={styles.swatches}>
              {SWATCHES.map((s) => (
                <View key={s.name} style={styles.swatch}>
                  <ClaySurface color={s.hex} radius={20} style={{ width: 56, height: 56 }} />
                  <AppText variant="label">{s.name}</AppText>
                  <AppText variant="label" muted>
                    {s.hex}
                  </AppText>
                </View>
              ))}
            </View>
          </Section>
        </GlassPanel>

        <GlassPanel blur={false} readable>
          <Section title="Clay buttons · squish on press">
            <Row>
              <ClayButton label="Continue" />
              <ClayButton label="Check in" color={palette.peach} />
              <ClayButton label="Breathe" color={palette.sky} />
            </Row>
          </Section>
          <Section title="Answer chips · when do cravings hit?">
            <Row>
              {TRIGGERS.map((x) => (
                <ClayChip key={x} label={x} selected={triggers.includes(x)} onPress={() => toggleTrigger(x)} />
              ))}
            </Row>
          </Section>
          <Section title="Breath coins">
            <Row>
              <ClayCoin />
              <ClayCoin size={56} label="+5" />
              <ClayCoin size={36} />
            </Row>
          </Section>
          <Section title="Paywall plans" last>
            <View style={{ gap: 18, paddingTop: 10 }}>
              <ClayPlanPill
                title="Yearly"
                price="$2.50/mo"
                note="$29.99 a year · 3 days free"
                badge="BEST VALUE"
                selected={plan === 'yearly'}
                onPress={() => setPlan('yearly')}
              />
              <ClayPlanPill
                title="Monthly"
                price="$7.99/mo"
                note="No trial"
                selected={plan === 'monthly'}
                onPress={() => setPlan('monthly')}
              />
            </View>
          </Section>
        </GlassPanel>

        <View style={{ height: 8 }} />
        <ClayButton label="A slip shows in lavender" color={palette.lavender} />
      </ScrollView>
    </Backdrop>
  );
}

function TimerUnit({ value, unit }: { value: number | string; unit: string }) {
  return (
    <View style={{ alignItems: 'center', minWidth: 62 }}>
      <AppText variant="hero" numeric style={{ fontSize: 44, lineHeight: 50 }}>
        {value}
      </AppText>
      <AppText variant="label" muted>
        {unit}
      </AppText>
    </View>
  );
}

function Section({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <View style={{ marginBottom: last ? 0 : 20, gap: 10 }}>
      <AppText variant="label" muted>
        {title.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  pair: { flexDirection: 'row', gap: 12 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  swatch: { alignItems: 'center', width: 72, gap: 4 },
});
