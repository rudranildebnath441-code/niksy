import { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { palette } from '../../theme/tokens';

const COLORS = [palette.mint, palette.sky, palette.peach, palette.lavender, palette.sunny];

type Piece = { x: number; delay: number; drift: number; size: number; color: string; spin: number; round: boolean };

/** Full-screen clay confetti. Re-fires when `fire` changes. */
export function Confetti({ fire, count = 36 }: { fire: number; count?: number }) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        delay: Math.random() * 250,
        drift: (Math.random() - 0.5) * 120,
        size: 8 + Math.random() * 10,
        color: COLORS[i % COLORS.length],
        spin: (Math.random() - 0.5) * 720,
        round: Math.random() > 0.5,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fire, count, width],
  );
  if (!fire || reduceMotion) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <ConfettiPiece key={`${fire}-${i}`} piece={p} height={height} />
      ))}
    </View>
  );
}

function ConfettiPiece({ piece, height }: { piece: Piece; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: 1900, easing: Easing.out(Easing.quad) }));
  }, [piece.delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.85 ? 1 : (1 - t.value) / 0.15,
    transform: [
      { translateX: piece.x + piece.drift * t.value },
      { translateY: -40 + (height + 80) * t.value },
      { rotate: `${piece.spin * t.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: piece.size,
          height: piece.round ? piece.size : piece.size * 0.6,
          borderRadius: piece.round ? piece.size : 3,
          backgroundColor: piece.color,
          boxShadow: 'inset 2px 2px 3px rgba(255,255,255,0.6), 1px 2px 3px rgba(28,35,64,0.2)',
        },
        style,
      ]}
    />
  );
}
