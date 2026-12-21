import { Canvas, Path, SweepGradient, vec } from '@shopify/react-native-skia';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '../../theme/ThemeProvider';
import { palette } from '../../theme/tokens';
import { circle } from './svgPath';

/** Progress ring toward the next milestone, with content in the middle. */
export function MilestoneRing({
  progress,
  size = 220,
  stroke = 16,
  children,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const { theme } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(Math.max(0.001, Math.min(1, progress)), { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [progress, p]);

  const r = (size - stroke) / 2;
  const c = size / 2;
  // Start at 12 o'clock: an SVG circle path starts at 9 o'clock, so rotate.
  const ring = circle(c, c, r);
  const end = useDerivedValue(() => p.value);

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={ring} style="stroke" strokeWidth={stroke} color={theme.mode === 'light' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.12)'} />
        <Path
          path={ring}
          style="stroke"
          strokeWidth={stroke}
          strokeCap="round"
          start={0}
          end={end}
          transform={[{ translateX: c }, { translateY: c }, { rotate: Math.PI / 2 }, { translateX: -c }, { translateY: -c }]}
        >
          <SweepGradient c={vec(c, c)} colors={[palette.mint, palette.sky, palette.mint]} />
        </Path>
      </Canvas>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}
