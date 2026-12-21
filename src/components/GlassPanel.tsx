import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  SensorType,
  useAnimatedSensor,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from 'react-native-reanimated';

import { deviceSupportsBlur } from '../theme/blurSupport';
import { useTheme } from '../theme/ThemeProvider';
import { blur, motion, radius } from '../theme/tokens';
import { useBlurTarget } from './Backdrop';

type Props = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Inner padding. Default 20. */
  padding?: number;
  /**
   * Real background blur. Keep it on for at most 2–3 panels on screen at once
   * (blur.maxLayers); turn it off for the rest.
   */
  blur?: boolean;
  /** Adds a darker/lighter tint so text keeps 4.5:1 contrast. */
  readable?: boolean;
  /** Demo only: render the old-Android fallback even when blur is supported. */
  forceFallback?: boolean;
  /** The soft light streak that follows phone tilt. */
  tiltLight?: boolean;
  radius?: number;
};

/** Frosted-glass structure: cards, tab bar, sheets, paywall card, timer header. */
export function GlassPanel({
  children,
  style,
  padding = 20,
  blur: wantBlur = true,
  readable = false,
  forceFallback = false,
  tiltLight = true,
  radius: r = radius.glass,
}: Props) {
  const { theme } = useTheme();
  const target = useBlurTarget();
  const reduceMotion = useReducedMotion();
  const useBlur = wantBlur && !forceFallback && deviceSupportsBlur();

  // Without blur, a stronger tint keeps the panel looking like glass.
  const fallbackFill =
    theme.mode === 'light' ? 'rgba(255, 255, 255, 0.34)' : 'rgba(30, 34, 60, 0.55)';

  return (
    <View style={[{ borderRadius: r, boxShadow: theme.glass.shadow }, style]}>
      <View style={[styles.clip, { borderRadius: r, borderColor: theme.glass.border }]}>
        {useBlur ? (
          <BlurView
            style={StyleSheet.absoluteFill}
            intensity={blur.intensity}
            tint={theme.mode === 'light' ? 'light' : 'dark'}
            blurMethod="dimezisBlurViewSdk31Plus"
            blurTarget={target ?? undefined}
          />
        ) : null}
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: useBlur ? theme.glass.fill : fallbackFill },
          ]}
        />
        {readable ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.glass.readableFill }]} />
        ) : null}
        {tiltLight && !reduceMotion ? (
          Platform.OS === 'web' ? <Streak /> : <TiltStreak />
        ) : null}
        <View
          style={[
            styles.topEdge,
            {
              backgroundImage: `linear-gradient(90deg, transparent, ${theme.glass.topHighlight}, transparent)`,
            },
          ]}
        />
        <View style={{ padding }}>{children}</View>
      </View>
    </View>
  );
}

const STREAK_IMAGE =
  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0) 100%)';

function Streak() {
  return <View pointerEvents="none" style={[styles.streak, { backgroundImage: STREAK_IMAGE }]} />;
}

/** Light streak that slides a little as the phone tilts (gravity sensor, UI thread). */
function TiltStreak() {
  const gravity = useAnimatedSensor(SensorType.GRAVITY, { interval: 32 });
  const animated = useAnimatedStyle(() => {
    const x = gravity.sensor.value.x; // roughly -9.8..9.8
    const shift = Math.max(-1, Math.min(1, x / 6)) * 60;
    return { transform: [{ translateX: withSpring(shift, motion.springGentle) }, { rotate: '15deg' }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.streak, { backgroundImage: STREAK_IMAGE }, animated]}
    />
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
  },
  // Fades to clear at both sides; tilted 15° so it reads as a light streak.
  streak: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    transform: [{ rotate: '15deg' }],
    left: '20%',
    width: '45%',
  },
});
