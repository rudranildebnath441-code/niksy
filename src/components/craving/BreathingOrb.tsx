import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { tapLight } from '../../theme/haptics';
import { palette } from '../../theme/tokens';
import { AppText } from '../AppText';

const IN = 4000;
const OUT = 6000;
const CYCLE = IN + OUT;

/** 60 seconds of slow breathing: 4 in, 6 out, six times. Reports 0..1 progress. */
export function BreathingOrb({ durationMs = 60_000, onProgress, onDone }: { durationMs?: number; onProgress: (p: number) => void; onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [left, setLeft] = useState(Math.round(durationMs / 1000));
  const s = useSharedValue(0.55);

  useEffect(() => {
    const start = Date.now();
    let lastPhase: 'in' | 'out' | null = null;
    const tick = () => {
      const t = Date.now() - start;
      const inCycle = t % CYCLE;
      const ph = inCycle < IN ? 'in' : 'out';
      if (ph !== lastPhase) {
        lastPhase = ph;
        setPhase(ph);
        tapLight();
        if (!reduceMotion) {
          s.value = withTiming(ph === 'in' ? 1 : 0.55, {
            duration: ph === 'in' ? IN - (inCycle % IN) : OUT - (inCycle - IN),
            easing: Easing.inOut(Easing.sin),
          });
        }
      }
      setLeft(Math.max(0, Math.ceil((durationMs - t) / 1000)));
      onProgress(Math.min(1, t / durationMs));
      if (t >= durationMs) {
        clearInterval(id);
        onDone();
      }
    };
    const id = setInterval(tick, 100);
    tick();
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const orb = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: 0.75 + s.value * 0.45 }], opacity: 0.25 + (1 - s.value) * 0.4 }));

  return (
    <View style={styles.wrap}>
      <View style={styles.stage}>
        <Animated.View style={[styles.ring, ring]} />
        <Animated.View style={[styles.orb, orb]} />
        <View style={StyleSheet.absoluteFill}>
          <View style={styles.label}>
            <AppText variant="title" color={palette.ink} align="center">
              {phase === 'in' ? 'Breathe in' : 'Breathe out'}
            </AppText>
          </View>
        </View>
      </View>
      <AppText variant="heading" numeric align="center">
        {left}s
      </AppText>
    </View>
  );
}

const SIZE = 230;
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 14 },
  stage: { width: SIZE + 60, height: SIZE + 60, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: SIZE + 50, height: SIZE + 50, borderRadius: SIZE, borderWidth: 3, borderColor: palette.sky },
  orb: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE,
    backgroundColor: palette.sky,
    boxShadow: `0px 0px 40px ${palette.sky}, inset 10px 12px 24px rgba(255,255,255,0.7), inset -12px -14px 26px rgba(28,35,64,0.18)`,
  },
  label: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
