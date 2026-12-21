import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  Oval,
  Path,
  RadialGradient,
  Shadow,
  vec,
} from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { buddyColors, type BuddyMood } from '../../domain/buddy';
import { circle, circles } from './svgPath';

/**
 * Nimbi, the clay cloud buddy. Drawn in a 200×200 box and scaled.
 * Gets fluffier (more puffs, bigger) with each growth stage.
 */

type Props = {
  mood: BuddyMood;
  /** Growth stage 0..8. */
  stage: number;
  size?: number;
  /** Change this number to make Nimbi do a happy hop. */
  hop?: number;
};

const C = 100;

function bodyPuffs(stage: number): [number, number, number][] {
  const g = 1 + Math.min(stage, 8) * 0.025;
  const base: [number, number, number][] = [
    [C, 92, 46 * g],
    [C - 44 * g, 112, 32 * g],
    [C + 44 * g, 112, 32 * g],
    [C - 22 * g, 128, 30 * g],
    [C + 22 * g, 128, 30 * g],
  ];
  // Extra fluff appears as Nimbi grows.
  const extra: [number, number, number][] = [
    [C - 30 * g, 76, 26 * g],
    [C + 32 * g, 78, 24 * g],
    [C - 62 * g, 122, 18 * g],
    [C + 62 * g, 122, 18 * g],
    [C, 62, 24 * g],
    [C - 50 * g, 90, 16 * g],
    [C + 50 * g, 92, 16 * g],
  ];
  return [...base, ...extra.slice(0, Math.min(extra.length, stage))];
}

export function Nimbi({ mood, stage, size = 200, hop = 0 }: Props) {
  const reduceMotion = useReducedMotion();
  const colors = buddyColors(mood, stage);
  const body = useMemo(() => circles(bodyPuffs(stage)), [stage]);
  const scale = size / 200;

  // Idle float.
  const float = useSharedValue(0);
  // Blink: 1 open, 0.1 closed.
  const blink = useSharedValue(1);
  // Hop / wobble.
  const hopY = useSharedValue(0);
  const wobble = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    float.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true);
    blink.value = withRepeat(
      withSequence(
        withDelay(3200, withTiming(0.1, { duration: 70 })),
        withTiming(1, { duration: 110 }),
      ),
      -1,
    );
  }, [reduceMotion, float, blink]);

  useEffect(() => {
    if (reduceMotion) return;
    if (mood === 'nervous') {
      wobble.value = withRepeat(withSequence(withTiming(-0.05, { duration: 90 }), withTiming(0.05, { duration: 90 })), -1, true);
    } else {
      wobble.value = withSpring(0);
    }
  }, [mood, reduceMotion, wobble]);

  useEffect(() => {
    if (!hop || reduceMotion) return;
    hopY.value = withSequence(withTiming(-26, { duration: 180, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 6, stiffness: 180 }));
  }, [hop, reduceMotion, hopY]);

  const transform = useDerivedValue(() => [
    { translateY: (float.value - 0.5) * 8 * scale + hopY.value * scale },
    { translateX: 100 * scale },
    { translateY: 130 * scale },
    { rotate: wobble.value },
    { translateX: -100 * scale },
    { translateY: -130 * scale },
    { scale },
  ]);
  const shadowTransform = useDerivedValue(() => [{ scale }]);
  const shadowOpacity = useDerivedValue(() => 0.22 - float.value * 0.06 + hopY.value * 0.004);

  const eyeH = useDerivedValue(() => 9 * blink.value);
  const eyeY = useDerivedValue(() => 104 - (9 * blink.value) / 2);
  const happy = mood === 'happy' || mood === 'joy';

  return (
    <Canvas style={{ width: size, height: size }}>
      {/* Ground shadow */}
      <Group transform={shadowTransform} opacity={shadowOpacity}>
        <Oval x={52} y={170} width={96} height={16} color="#1C2340">
          <BlurMask blur={7} style="normal" />
        </Oval>
      </Group>

      <Group transform={transform}>
        {/* Clay body: drop shadow + top-left light + bottom-right inner shade */}
        <Path path={body}>
          <RadialGradient c={vec(78, 70)} r={120} colors={['#FFFFFF', colors.body, colors.shade]} positions={[0, 0.45, 1]} />
          <Shadow dx={6} dy={10} blur={10} color="rgba(28,35,64,0.22)" />
          <Shadow dx={-6} dy={-8} blur={8} color="rgba(28,35,64,0.12)" inner />
          <Shadow dx={6} dy={8} blur={8} color="rgba(255,255,255,0.9)" inner />
        </Path>

        {/* Smog puffs when Nimbi is smoggy */}
        {mood === 'smoggy' ? (
          <Group opacity={0.55}>
            <Circle cx={40} cy={62} r={14} color="#8E86A6">
              <BlurMask blur={6} style="normal" />
            </Circle>
            <Circle cx={162} cy={70} r={11} color="#8E86A6">
              <BlurMask blur={6} style="normal" />
            </Circle>
            <Circle cx={150} cy={44} r={7} color="#8E86A6">
              <BlurMask blur={4} style="normal" />
            </Circle>
          </Group>
        ) : null}

        {/* Cheeks */}
        <Circle cx={68} cy={122} r={10} color={colors.cheek} opacity={0.55}>
          <BlurMask blur={4} style="normal" />
        </Circle>
        <Circle cx={132} cy={122} r={10} color={colors.cheek} opacity={0.55}>
          <BlurMask blur={4} style="normal" />
        </Circle>

        {/* Eyes */}
        {happy ? (
          <Group>
            <Path path="M74,106 q9,-12 18,0" style="stroke" strokeWidth={6} strokeCap="round" color="#1C2340" />
            <Path path="M108,106 q9,-12 18,0" style="stroke" strokeWidth={6} strokeCap="round" color="#1C2340" />
          </Group>
        ) : mood === 'smoggy' ? (
          <Group>
            <Path path="M74,104 h18" style="stroke" strokeWidth={6} strokeCap="round" color="#1C2340" />
            <Path path="M108,104 h18" style="stroke" strokeWidth={6} strokeCap="round" color="#1C2340" />
          </Group>
        ) : (
          <Group>
            <Oval x={77} y={eyeY} width={12} height={eyeH} color="#1C2340" />
            <Oval x={111} y={eyeY} width={12} height={eyeH} color="#1C2340" />
            <Path path={circle(86, 101, 2)} color="#FFFFFF" />
            <Path path={circle(120, 101, 2)} color="#FFFFFF" />
          </Group>
        )}

        {/* Mouth */}
        {mood === 'joy' ? (
          <Path path="M88,118 q12,20 24,0 z" color="#1C2340" />
        ) : happy ? (
          <Path path="M88,118 q12,13 24,0" style="stroke" strokeWidth={5} strokeCap="round" color="#1C2340" />
        ) : mood === 'nervous' ? (
          <Path path="M88,124 q4,-5 8,0 q4,5 8,0 q4,-5 8,0" style="stroke" strokeWidth={4} strokeCap="round" color="#1C2340" />
        ) : mood === 'okay' ? (
          <Path path="M92,120 q8,7 16,0" style="stroke" strokeWidth={5} strokeCap="round" color="#1C2340" />
        ) : (
          <Path path="M92,124 q8,-6 16,0" style="stroke" strokeWidth={5} strokeCap="round" color="#1C2340" />
        )}

        {/* Sparkle at later stages */}
        {stage >= 4 && happy ? (
          <Path path="M160,48 l3,9 l9,3 l-9,3 l-3,9 l-3,-9 l-9,-3 l9,-3 z" color="#FFD66B" />
        ) : null}
      </Group>
    </Canvas>
  );
}
