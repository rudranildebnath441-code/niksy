import { BlurMask, Canvas, Circle, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { mixHex } from '../theme/color';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Sky gradients: hazy grey-violet on quit day, bright and clear as nicotine-free
 * days add up. [top, middle, bottom] for each end of the scale.
 */
const SKY = {
  light: {
    hazy: ['#8E86A6', '#ADA4BF', '#CBC3D6'],
    clear: ['#6FB8FF', '#A9DBFF', '#DDF7EE'],
    cloudHazy: '#D9D2E3',
    cloudClear: '#FFFFFF',
  },
  dark: {
    hazy: ['#1E1A2E', '#2E2842', '#3E3556'],
    clear: ['#0F2350', '#1D3D72', '#2C5A7E'],
    cloudHazy: '#4A4262',
    cloudClear: '#6E8FC4',
  },
} as const;

/** Map days nicotine-free to sky clarity, 0 (quit day) to 1 (about a year). */
export function clarityForDays(days: number): number {
  if (days <= 0) return 0;
  // Fast early progress, slow later: log scale up to 365 days.
  return Math.min(1, Math.log(1 + days) / Math.log(366));
}

type Props = {
  /** 0 = hazy quit day, 1 = clear sky. */
  clarity: number;
};

const DRIFT_MS = 24000;

export function SkyBackground({ clarity }: Props) {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const sky = SKY[theme.mode];

  const colors = sky.hazy.map((c, i) => mixHex(c, sky.clear[i], clarity));
  const cloud = mixHex(sky.cloudHazy, sky.cloudClear, clarity);
  const cloudOpacity = theme.mode === 'light' ? 0.35 + 0.3 * clarity : 0.25;

  // One slow 0→1→0 loop drives every cloud.
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) {
      t.value = 0.5;
      return;
    }
    t.value = withRepeat(
      withTiming(1, { duration: DRIFT_MS, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [reduceMotion, t]);

  const c1x = useDerivedValue(() => width * (0.15 + 0.25 * t.value));
  const c2x = useDerivedValue(() => width * (0.95 - 0.3 * t.value));
  const c3x = useDerivedValue(() => width * (0.4 + 0.2 * t.value));
  const c2y = useDerivedValue(() => height * (0.42 + 0.04 * t.value));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height}>
        <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={colors} />
      </Rect>
      <Circle cx={c1x} cy={height * 0.14} r={width * 0.38} color={cloud} opacity={cloudOpacity}>
        <BlurMask blur={60} style="normal" />
      </Circle>
      <Circle cx={c2x} cy={c2y} r={width * 0.45} color={cloud} opacity={cloudOpacity * 0.8}>
        <BlurMask blur={70} style="normal" />
      </Circle>
      <Circle cx={c3x} cy={height * 0.85} r={width * 0.5} color={cloud} opacity={cloudOpacity * 0.7}>
        <BlurMask blur={80} style="normal" />
      </Circle>
    </Canvas>
  );
}
