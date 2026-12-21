import { BlurMask, Canvas, Circle, Group, Oval, Path, RadialGradient, Shadow, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { circles } from './svgPath';

const BODY = circles([
  [100, 100, 52],
  [58, 112, 34],
  [142, 112, 34],
  [76, 70, 30],
  [126, 72, 28],
  [100, 136, 34],
]);

/**
 * A craving, drawn as a small grumpy smog cloud. `size01` (0..1) shrinks it as
 * the user breathes or rides the urge; at 0 it's gone.
 */
export function SmogMonster({ size = 220, shrink }: { size?: number; shrink: SharedValue<number> }) {
  const reduceMotion = useReducedMotion();
  const wob = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    wob.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduceMotion, wob]);

  const k = size / 200;
  const transform = useDerivedValue(() => {
    const sc = Math.max(0.0001, shrink.value) * (1 + (wob.value - 0.5) * 0.06);
    return [
      { translateX: 100 * k },
      { translateY: 100 * k },
      { scale: sc * k },
      { rotate: (wob.value - 0.5) * 0.08 },
      { translateX: -100 },
      { translateY: -100 },
    ];
  });
  const opacity = useDerivedValue(() => Math.min(1, shrink.value * 1.6));

  return (
    <Canvas style={{ width: size, height: size }}>
      <Group transform={transform} opacity={opacity}>
        {/* Haze around it */}
        <Circle cx={100} cy={104} r={78} color="#6E6588" opacity={0.35}>
          <BlurMask blur={22} style="normal" />
        </Circle>
        <Path path={BODY}>
          <RadialGradient c={vec(80, 70)} r={130} colors={['#A69CC0', '#6E6588', '#4A4262']} positions={[0, 0.5, 1]} />
          <Shadow dx={5} dy={8} blur={10} color="rgba(20,16,40,0.35)" />
          <Shadow dx={5} dy={6} blur={6} color="rgba(255,255,255,0.35)" inner />
        </Path>
        {/* Grumpy brows and eyes */}
        <Path path="M70,88 l22,8" style="stroke" strokeWidth={6} strokeCap="round" color="#1E1A2E" />
        <Path path="M130,88 l-22,8" style="stroke" strokeWidth={6} strokeCap="round" color="#1E1A2E" />
        <Oval x={74} y={98} width={14} height={14} color="#FFFFFF" />
        <Oval x={112} y={98} width={14} height={14} color="#FFFFFF" />
        <Circle cx={83} cy={106} r={4} color="#1E1A2E" />
        <Circle cx={117} cy={106} r={4} color="#1E1A2E" />
        <Path path="M86,132 q14,-10 28,0" style="stroke" strokeWidth={5} strokeCap="round" color="#1E1A2E" />
      </Group>
    </Canvas>
  );
}
