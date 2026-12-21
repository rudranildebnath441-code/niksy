import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AppText } from '../components/AppText';
import { Confetti } from '../components/art/Confetti';
import { Nimbi } from '../components/art/Nimbi';
import { ClayButton, ClayChip } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Icon } from '../components/Icon';
import { Screen, TopBar } from '../components/ui';
import type { CheckIn, Mood } from '../domain/types';
import { useProgress } from '../hooks/useProgress';
import { useApp } from '../store/useApp';
import { tapSelect } from '../theme/haptics';
import { motion, palette } from '../theme/tokens';

const MOODS: { v: Mood; e: string; l: string }[] = [
  { v: 1, e: '😣', l: 'Rough' },
  { v: 2, e: '😕', l: 'Meh' },
  { v: 3, e: '😐', l: 'Okay' },
  { v: 4, e: '🙂', l: 'Good' },
  { v: 5, e: '😄', l: 'Great' },
];

export default function CheckInScreen() {
  const p = useProgress(60_000);
  const s = useApp();
  const [mood, setMood] = useState<Mood | null>(null);
  const [cravings, setCravings] = useState<CheckIn['cravings'] | null>(null);
  const [used, setUsed] = useState<boolean | null>(null);
  const [stage, setStage] = useState<'form' | 'slip' | 'done'>('form');
  const [useShield, setUseShield] = useState(true);
  const [party, setParty] = useState(0);
  if (!p) return null;

  const ready = mood !== null && cravings !== null && used !== null;

  const submit = () => {
    if (!ready) return;
    if (used) {
      setStage('slip');
      return;
    }
    s.logCheckIn({ mood: mood!, cravings: cravings!, used: false });
    setParty((x) => x + 1);
    setStage('done');
  };

  const [shielded, setShielded] = useState(false);

  const saveSlip = () => {
    const shield = useShield && s.shields > 0;
    setShielded(shield);
    s.logSlip(shield);
    s.logCheckIn({ mood: mood!, cravings: cravings!, used: true });
    setStage('done');
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <>
      <Screen clarity={p.clarity} header={<TopBar close onBack={close} title="Check-in" />}>
        {stage === 'form' && (
          <Animated.View entering={FadeIn} style={{ gap: 18 }}>
            <View style={{ alignItems: 'center' }}>
              <Nimbi mood={mood && mood >= 4 ? 'happy' : 'okay'} stage={p.stage} size={120} hop={mood ?? 0} />
            </View>
            <GlassPanel readable>
              <AppText variant="heading" align="center">
                How are you feeling?
              </AppText>
              <View style={styles.moods}>
                {MOODS.map((m) => (
                  <MoodButton key={m.v} emoji={m.e} label={m.l} selected={mood === m.v} onPress={() => setMood(m.v)} />
                ))}
              </View>
            </GlassPanel>
            <GlassPanel blur={false} readable>
              <AppText variant="heading" align="center">
                Cravings today?
              </AppText>
              <View style={styles.row}>
                <ClayChip label="None" selected={cravings === 'none'} onPress={() => setCravings('none')} />
                <ClayChip label="Some" selected={cravings === 'some'} onPress={() => setCravings('some')} />
                <ClayChip label="Lots" selected={cravings === 'lots'} onPress={() => setCravings('lots')} />
              </View>
            </GlassPanel>
            <GlassPanel blur={false} readable>
              <AppText variant="heading" align="center">
                Did you use nicotine today?
              </AppText>
              <View style={styles.row}>
                <ClayChip label="No" selected={used === false} onPress={() => setUsed(false)} />
                <ClayChip label="Yes" selected={used === true} onPress={() => setUsed(true)} />
              </View>
            </GlassPanel>
            <ClayButton label="Save check-in" size="lg" onPress={submit} style={{ opacity: ready ? 1 : 0.45 }} />
          </Animated.View>
        )}

        {stage === 'slip' && (
          <Animated.View entering={FadeInDown} style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}>
              <Nimbi mood="cloudy" stage={p.stage} size={150} />
            </View>
            <AppText variant="title" align="center">
              Thanks for being honest.
            </AppText>
            <AppText variant="body" muted align="center">
              A slip is part of quitting, not a failure. Your total nicotine-free days and money saved keep counting. Only today won't count.
            </AppText>
            {s.shields > 0 ? (
              <GlassPanel readable>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="shield" size={26} />
                  <AppText variant="heading" style={{ flex: 1 }}>
                    Use a shield to keep your streak?
                  </AppText>
                </View>
                <AppText variant="body" muted style={{ marginTop: 6 }}>
                  You have {s.shields}. One shield covers this slip.
                </AppText>
                <View style={[styles.row, { justifyContent: 'flex-start' }]}>
                  <ClayChip label="Yes, use a shield" selected={useShield} onPress={() => setUseShield(true)} />
                  <ClayChip label="No" selected={!useShield} onPress={() => setUseShield(false)} />
                </View>
              </GlassPanel>
            ) : (
              <GlassPanel blur={false} readable>
                <AppText variant="body">
                  Your current streak will restart from now. Earn coins to buy a streak shield for next time.
                </AppText>
              </GlassPanel>
            )}
            <ClayButton label="Save and keep going" size="lg" color={palette.lavender} onPress={saveSlip} />
          </Animated.View>
        )}

        {stage === 'done' && (
          <Animated.View entering={FadeInDown} style={{ gap: 16, alignItems: 'center' }}>
            <Nimbi mood={used ? 'cloudy' : 'joy'} stage={p.stage} size={170} hop={party} />
            <AppText variant="title" align="center">
              {used ? (shielded ? 'Streak protected.' : "Tomorrow's a fresh start.") : 'Checked in. +3 coins!'}
            </AppText>
            <AppText variant="body" muted align="center">
              {used
                ? shielded
                  ? `Your shield took the hit. ${s.buddyName} is a little cloudy, and your streak is safe.`
                  : `${s.buddyName} is a little cloudy today, and still right here with you.`
                : `${s.buddyName} is proud of you.`}
            </AppText>
            <ClayButton label="Done" size="lg" style={{ alignSelf: 'stretch' }} onPress={close} />
          </Animated.View>
        )}
      </Screen>
      <Confetti fire={party} />
    </>
  );
}

function MoodButton({ emoji, label, selected, onPress }: { emoji: string; label: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={() => {
        tapSelect();
        onPress();
      }}
      onPressIn={() => (scale.value = withSpring(0.88, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
      style={{ alignItems: 'center', gap: 4 }}
    >
      <Animated.View style={[styles.mood, selected && { backgroundColor: palette.mint }, style]}>
        <AppText variant="title">{emoji}</AppText>
      </Animated.View>
      <AppText variant="label" muted>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  moods: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  mood: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    boxShadow: '4px 6px 12px rgba(28,35,64,0.18), inset 3px 3px 6px rgba(255,255,255,0.7), inset -4px -5px 8px rgba(28,35,64,0.12)',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 12 },
});
