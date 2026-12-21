import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { tapLight, tapSelect } from '../theme/haptics';
import { useTheme } from '../theme/ThemeProvider';
import { motion, palette, radius } from '../theme/tokens';
import { AppText } from './AppText';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function clayShadow(theme: ReturnType<typeof useTheme>['theme'], pressed = false): string {
  const outer = pressed ? '4px 6px 12px rgba(28, 35, 64, 0.22)' : theme.clay.outerShadow;
  return `${outer}, ${theme.clay.innerLight}, ${theme.clay.innerShade}`;
}

/** Squish to 94% with a spring back and a light haptic tap. */
function useSquish(onPressIn?: () => void) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return {
    style,
    onPressIn: () => {
      scale.value = withSpring(motion.pressScale, motion.spring);
      (onPressIn ?? tapLight)();
    },
    onPressOut: () => {
      scale.value = withSpring(1, motion.spring);
    },
  };
}

type ClayProps = {
  children?: ReactNode;
  color?: string;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Static clay shape (badges, jar, coins). */
export function ClaySurface({ children, color = palette.mint, radius: r = radius.clay, style }: ClayProps) {
  const { theme } = useTheme();
  return (
    <View style={[{ backgroundColor: color, borderRadius: r, boxShadow: clayShadow(theme) }, style]}>
      {children}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  color?: string;
  size?: 'md' | 'lg';
  /** Soft pulsing glow, for the craving button. */
  glow?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function ClayButton({
  label,
  onPress,
  color = palette.mint,
  size = 'md',
  glow = false,
  style,
  accessibilityHint,
}: ButtonProps) {
  const { theme } = useTheme();
  const squish = useSquish();
  const big = size === 'lg';
  return (
    <View style={style}>
      {glow ? <Glow color={color} /> : null}
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        onPressIn={squish.onPressIn}
        onPressOut={squish.onPressOut}
        style={[
          styles.button,
          {
            backgroundColor: color,
            boxShadow: clayShadow(theme),
            minHeight: big ? 76 : 56,
            borderRadius: big ? 38 : radius.clay,
            paddingHorizontal: big ? 36 : 26,
          },
          squish.style,
        ]}
      >
        <AppText variant={big ? 'title' : 'heading'} color={palette.ink} align="center">
          {label}
        </AppText>
      </AnimatedPressable>
    </View>
  );
}

function Glow({ color }: { color: string }) {
  const reduceMotion = useReducedMotion();
  const o = useSharedValue(0.55);
  useEffect(() => {
    if (reduceMotion) return;
    o.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [o, reduceMotion]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: 40, boxShadow: `0px 0px 36px 6px ${color}` },
        style,
      ]}
    />
  );
}

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

/** Onboarding answer chip. */
export function ClayChip({ label, selected = false, onPress }: ChipProps) {
  const { theme } = useTheme();
  const squish = useSquish(tapSelect);
  const bg = selected ? palette.mint : theme.mode === 'light' ? '#FFFFFF' : '#3A4166';
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={squish.onPressIn}
      onPressOut={squish.onPressOut}
      style={[styles.chip, { backgroundColor: bg, boxShadow: clayShadow(theme) }, squish.style]}
    >
      <AppText variant="bodyStrong" color={selected || theme.mode === 'light' ? palette.ink : palette.cloud}>
        {label}
      </AppText>
    </AnimatedPressable>
  );
}

type PlanProps = {
  title: string;
  price: string;
  note?: string;
  badge?: string;
  selected?: boolean;
  onPress?: () => void;
};

/** Paywall plan option. The selected plan glows. */
export function ClayPlanPill({ title, price, note, badge, selected = false, onPress }: PlanProps) {
  const { theme } = useTheme();
  const squish = useSquish(tapSelect);
  const bg = selected ? palette.mint : theme.mode === 'light' ? '#FFFFFF' : '#3A4166';
  const text = selected || theme.mode === 'light' ? palette.ink : palette.cloud;
  return (
    <View>
      {selected ? <Glow color={palette.mint} /> : null}
      <AnimatedPressable
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        onPress={onPress}
        onPressIn={squish.onPressIn}
        onPressOut={squish.onPressOut}
        style={[styles.plan, { backgroundColor: bg, boxShadow: clayShadow(theme) }, squish.style]}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="heading" color={text}>
            {title}
          </AppText>
          {note ? (
            <AppText variant="label" color={text} style={{ opacity: 0.8 }}>
              {note}
            </AppText>
          ) : null}
        </View>
        <AppText variant="heading" color={text} numeric>
          {price}
        </AppText>
        {badge ? (
          <View style={styles.badge}>
            <AppText variant="label" color={palette.ink}>
              {badge}
            </AppText>
          </View>
        ) : null}
      </AnimatedPressable>
    </View>
  );
}

/** Breath coin. */
export function ClayCoin({ size = 44, label }: { size?: number; label?: string }) {
  return (
    <ClaySurface
      color={palette.sunny}
      radius={size / 2}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        style={{
          width: size * 0.62,
          height: size * 0.62,
          borderRadius: size,
          borderWidth: 2,
          borderColor: 'rgba(28, 35, 64, 0.18)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {label ? (
          <AppText variant="label" color={palette.ink} numeric>
            {label}
          </AppText>
        ) : null}
      </View>
    </ClaySurface>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: radius.clay,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 22,
    borderRadius: radius.clayPill,
  },
  badge: {
    position: 'absolute',
    top: -12,
    right: 22,
    backgroundColor: palette.sunny,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
});
