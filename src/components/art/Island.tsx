import { Canvas, Circle, Group, LinearGradient, Oval, Path, Shadow, vec } from '@shopify/react-native-skia';

import { palette } from '../../theme/tokens';

/** Small floating clay island under Nimbi. Grows flowers as stages add up. */
export function Island({ width = 260, stage = 0 }: { width?: number; stage?: number }) {
  const s = width / 260;
  const flowers = [
    { x: 58, c: palette.peach },
    { x: 202, c: palette.lavender },
    { x: 82, c: palette.sunny },
    { x: 180, c: palette.sky },
    { x: 40, c: palette.lavender },
    { x: 222, c: palette.peach },
  ].slice(0, Math.min(6, stage));
  return (
    <Canvas style={{ width, height: 96 * s }}>
      <Group transform={[{ scale: s }]}>
        {/* Rock underside */}
        <Path path="M18,36 Q130,120 242,36 Z">
          <LinearGradient start={vec(0, 30)} end={vec(0, 96)} colors={['#E9C9B8', '#C79A86']} />
          <Shadow dx={4} dy={8} blur={10} color="rgba(28,35,64,0.18)" />
        </Path>
        {/* Grass top */}
        <Oval x={10} y={18} width={240} height={36}>
          <LinearGradient start={vec(0, 18)} end={vec(0, 54)} colors={['#B6F0DC', palette.mint]} />
          <Shadow dx={-3} dy={-4} blur={5} color="rgba(28,35,64,0.12)" inner />
          <Shadow dx={3} dy={4} blur={4} color="rgba(255,255,255,0.8)" inner />
        </Oval>
        {flowers.map((f, i) => (
          <Group key={i}>
            <Path path={`M${f.x},36 v-14`} style="stroke" strokeWidth={3} color="#5FC4A3" strokeCap="round" />
            <Circle cx={f.x} cy={20} r={7} color={f.c}>
              <Shadow dx={1} dy={2} blur={2} color="rgba(28,35,64,0.2)" />
            </Circle>
            <Circle cx={f.x} cy={20} r={2.5} color="#FFFFFF" />
          </Group>
        ))}
      </Group>
    </Canvas>
  );
}
