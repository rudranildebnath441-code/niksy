import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Confetti } from '../components/art/Confetti';
import { Nimbi } from '../components/art/Nimbi';
import { SmogMonster } from '../components/art/SmogMonster';
import { Backdrop } from '../components/Backdrop';
import { ClayButton, ClayChip, ClayCoin } from '../components/Clay';
import { BreathingOrb } from '../components/craving/BreathingOrb';
import { BubbleGame } from '../components/craving/BubbleGame';
import { UrgeSurf } from '../components/craving/UrgeSurf';
import { GlassPanel } from '../components/GlassPanel';
import { Icon } from '../components/Icon';
import { IconButton } from '../components/ui';
import { TRIGGER_OPTIONS, reasonLabel } from '../domain/options';
import { REWARDS, comboBonus, comboCount } from '../domain/game';
import { formatMoney } from '../domain/progress';
import type { Craving, CravingTool, Trigger } from '../domain/types';
import { useProgress } from '../hooks/useProgress';
import { useApp } from '../store/useApp';
import { tapLight } from '../theme/haptics';
import { ForceDark } from '../theme/ThemeProvider';
import { palette } from '../theme/tokens';

type Stage = 'pick' | 'tool' | 'won' | 'rate';

const TOOLS: { id: CravingTool; title: string; detail: string; color: string; emoji: string }[] = [
  { id: 'breathe', title: 'Breathe', detail: '60 seconds', color: palette.sky, emoji: '🌬️' },
  { id: 'surf', title: 'Urge surf', detail: '3 minutes', color: palette.mint, emoji: '🌊' },
  { id: 'bubbles', title: 'Pop bubbles', detail: 'Pop 20', color: palette.lavender, emoji: '🫧' },
  { id: 'reasons', title: 'My reasons', detail: 'Remember why', color: palette.peach, emoji: '💚' },
];

export default function CravingScreen() {
  const { free } = useLocalSearchParams<{ free?: string }>();
  const isFree = free === '1';
  const insets = useSafeAreaInsets();
  const p = useProgress();
  const buddyName = useApp((s) => s.buddyName);
  const logCraving = useApp((s) => s.logCraving);
  const cravings = useApp((s) => s.cravings);
  const slips = useApp((s) => s.slips);
  const [stage, setStage] = useState<Stage>('pick');
  const [tool, setTool] = useState<CravingTool>('breathe');
  const [strength, setStrength] = useState<Craving['strength'] | null>(null);
  const [trigger, setTrigger] = useState<Trigger | 'other' | null>(null);
  const [party, setParty] = useState(0);
  const shrink = useSharedValue(1);

  const onProgress = useCallback((v: number) => {
    shrink.value = withTiming(Math.max(0.12, 1 - v * 0.88), { duration: 300 });
  }, [shrink]);

  const onDone = useCallback(() => {
    shrink.value = withSpring(0, { damping: 8, stiffness: 120 });
    tapLight();
    setStage('won');
    setParty((x) => x + 1);
  }, [shrink]);

  const start = (t: CravingTool) => {
    if (isFree && t !== 'breathe') {
      router.push({ pathname: '/paywall', params: { source: 'locked' } });
      return;
    }
    shrink.value = 1;
    setTool(t);
    setStage('tool');
  };

  const save = () => {
    if (!strength) return;
    logCraving({ strength, trigger: trigger ?? 'other', tool });
    close();
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Coins this win will earn once saved, including any combo bonus.
  const reward =
    REWARDS.craving +
    comboBonus(comboCount([...cravings, { at: new Date().toISOString(), strength: 3, trigger: 'other', tool }], slips));

  if (!p) return null;

  return (
    <ForceDark>
      <Backdrop clarity={Math.min(0.5, p.clarity)}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,12,30,0.55)' }]} />
        <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.top}>
            <IconButton icon="close" label="Close" onPress={close} />
            <AppText variant="label" muted>
              CRAVING SPACE
            </AppText>
            <View style={{ width: 44 }} />
          </View>

          {stage === 'pick' && (
            <Animated.View entering={FadeIn} style={{ flex: 1, gap: 16 }}>
              <View style={{ alignItems: 'center' }}>
                <SmogMonster size={190} shrink={shrink} />
              </View>
              <AppText variant="title" align="center">
                A craving showed up.{'\n'}Let's shrink it.
              </AppText>
              <AppText variant="body" muted align="center">
                It will peak and pass, usually within minutes. Pick a tool.
              </AppText>
              <View style={styles.grid}>
                {TOOLS.map((t) => {
                  const locked = isFree && t.id !== 'breathe';
                  return (
                    <Pressable key={t.id} onPress={() => start(t.id)} style={{ width: '48%' }} accessibilityRole="button" accessibilityLabel={t.title}>
                      <View style={[styles.tool, { backgroundColor: t.color, opacity: locked ? 0.55 : 1 }]}>
                        <AppText variant="title" color={palette.ink}>
                          {t.emoji}
                        </AppText>
                        <AppText variant="heading" color={palette.ink}>
                          {t.title}
                        </AppText>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          {locked ? <Icon name="lock" size={14} color={palette.ink} /> : null}
                          <AppText variant="label" color={palette.ink}>
                            {locked ? 'Full plan' : t.detail}
                          </AppText>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {stage === 'tool' && (
            <Animated.View entering={FadeIn} style={{ flex: 1, gap: 10 }}>
              <View style={{ alignItems: 'center', height: tool === 'bubbles' ? 110 : 150 }}>
                <SmogMonster size={tool === 'bubbles' ? 110 : 150} shrink={shrink} />
              </View>
              <View style={{ flex: 1, justifyContent: 'center' }}>
                {tool === 'breathe' && <BreathingOrb onProgress={onProgress} onDone={onDone} />}
                {tool === 'surf' && <UrgeSurf onProgress={onProgress} onDone={onDone} />}
                {tool === 'bubbles' && <BubbleGame onProgress={onProgress} onDone={onDone} />}
                {tool === 'reasons' && (
                  <GlassPanel readable>
                    <AppText variant="label" muted>
                      WHY YOU'RE DOING THIS
                    </AppText>
                    <View style={{ gap: 10, marginTop: 10 }}>
                      {p.profile.reasons.map((r) => (
                        <Animated.View key={r} entering={FadeInDown}>
                          <AppText variant="title">{reasonLabel(r)}</AppText>
                        </Animated.View>
                      ))}
                    </View>
                    <AppText variant="bodyStrong" style={{ marginTop: 16 }}>
                      You've already saved {formatMoney(p.moneySaved, p.profile.currency)}.
                    </AppText>
                    <AppText variant="body" muted>
                      A craving lasts minutes. Your reasons last. You can do this.
                    </AppText>
                  </GlassPanel>
                )}
              </View>
              {tool !== 'breathe' ? (
                <ClayButton label="I'm OK now" color={palette.cloud} onPress={onDone} />
              ) : null}
            </Animated.View>
          )}

          {stage === 'won' && (
            <Animated.View entering={ZoomIn.springify()} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <Nimbi mood="joy" stage={p.stage} size={190} hop={party} />
              <AppText variant="hero" align="center" style={{ fontSize: 40, lineHeight: 46 }}>
                Smog popped!
              </AppText>
              <AppText variant="body" muted align="center">
                You and {buddyName} beat that craving.
              </AppText>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <ClayCoin size={40} />
                <ClayCoin size={48} label={`+${reward}`} />
                <ClayCoin size={40} />
              </View>
              <ClayButton
                label={isFree ? 'Done' : 'Continue'}
                size="lg"
                glow
                style={{ alignSelf: 'stretch', marginTop: 20 }}
                onPress={() => (isFree ? close() : setStage('rate'))}
              />
            </Animated.View>
          )}

          {stage === 'rate' && (
            <Animated.View entering={FadeInDown} style={{ flex: 1, gap: 18 }}>
              <AppText variant="title" align="center">
                How strong was it?
              </AppText>
              <View style={styles.strength}>
                {([1, 2, 3, 4, 5] as const).map((n) => (
                  <ClayChip key={n} label={String(n)} selected={strength === n} onPress={() => setStrength(n)} />
                ))}
              </View>
              <AppText variant="title" align="center">
                What set it off?
              </AppText>
              <View style={styles.wrap}>
                {TRIGGER_OPTIONS.map((t) => (
                  <ClayChip key={t.id} label={`${t.emoji}  ${t.label}`} selected={trigger === t.id} onPress={() => setTrigger(t.id)} />
                ))}
                <ClayChip label="🤷  Something else" selected={trigger === 'other'} onPress={() => setTrigger('other')} />
              </View>
              <View style={{ flex: 1 }} />
              <ClayButton
                label="Save and collect coins"
                size="lg"
                onPress={save}
                style={{ opacity: strength ? 1 : 0.45 }}
              />
            </Animated.View>
          )}
        </View>
        <Confetti fire={party} />
      </Backdrop>
    </ForceDark>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 18, gap: 12, maxWidth: 560, width: '100%', alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  tool: {
    borderRadius: 30,
    padding: 18,
    gap: 2,
    minHeight: 132,
    boxShadow: '6px 10px 20px rgba(0,0,0,0.3), inset 5px 6px 10px rgba(255,255,255,0.6), inset -6px -8px 14px rgba(28,35,64,0.18)',
  },
  strength: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
});
