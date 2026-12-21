import { Canvas, Circle, Group, LinearGradient, Path, RoundedRect, Shadow, vec } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { palette } from '../../theme/tokens';
import { roundRect } from './svgPath';

/** Clay money jar that fills with coins toward a goal (0..1). */
export function MoneyJar({ fill, size = 120 }: { fill: number; size?: number }) {
  const level = useSharedValue(0);
  useEffect(() => {
    level.value = withTiming(Math.max(0, Math.min(1, fill)), { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [fill, level]);

  const s = size / 120;
  // Jar inner area: x 22..98, y 34..108.
  const coins = useMemo(() => {
    const out: { x: number; y: number; r: number }[] = [];
    let row = 0;
    for (let y = 100; y > 36; y -= 9, row++) {
      for (let x = 30 + (row % 2) * 6; x < 92; x += 13) out.push({ x, y, r: 6.5 });
    }
    return out;
  }, []);
  const clipTop = useDerivedValue(() => 108 - level.value * 72);
  const coinClip = useDerivedValue(() => roundRect(22, clipTop.value, 76, 108 - clipTop.value + 0.01, 6));

  return (
    <Canvas style={{ width: size, height: size }}>
      <Group transform={[{ scale: s }]}>
        {/* Glass body */}
        <Path path={roundRect(18, 28, 84, 86, 22)} color="rgba(255,255,255,0.55)">
          <Shadow dx={4} dy={8} blur={10} color="rgba(28,35,64,0.18)" />
          <Shadow dx={-3} dy={-4} blur={6} color="rgba(28,35,64,0.10)" inner />
        </Path>
        {/* Coins, clipped to the fill level */}
        <Group clip={coinClip}>
          {coins.map((c, i) => (
            <Circle key={i} cx={c.x} cy={c.y} r={c.r} color={i % 3 === 0 ? '#FFC94A' : palette.sunny}>
              <Shadow dx={1} dy={2} blur={2} color="rgba(28,35,64,0.25)" />
            </Circle>
          ))}
        </Group>
        {/* Glass shine */}
        <RoundedRect x={28} y={40} width={8} height={50} r={4} color="rgba(255,255,255,0.65)" />
        {/* Clay lid */}
        <Path path={roundRect(24, 14, 72, 20, 10)}>
          <LinearGradient start={vec(0, 14)} end={vec(0, 34)} colors={['#FFD3C2', palette.peach]} />
          <Shadow dx={2} dy={4} blur={5} color="rgba(28,35,64,0.22)" />
          <Shadow dx={3} dy={3} blur={3} color="rgba(255,255,255,0.8)" inner />
        </Path>
      </Group>
    </Canvas>
  );
}
