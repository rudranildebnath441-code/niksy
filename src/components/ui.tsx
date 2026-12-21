import { router } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeInDown, FadeOutUp, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tapLight } from '../theme/haptics';
import { useTheme } from '../theme/ThemeProvider';
import { fonts, motion, palette } from '../theme/tokens';
import { AppText } from './AppText';
import { Backdrop } from './Backdrop';
import { Icon, type IconName } from './Icon';

/** Sky backdrop + safe-area scroll view. Every screen uses this. */
export function Screen({
  clarity,
  children,
  scroll = true,
  contentStyle,
  bottomInset = 40,
  header,
}: {
  clarity: number;
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  bottomInset?: number;
  header?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: insets.top + 12, paddingBottom: insets.bottom + bottomInset };
  return (
    <Backdrop clarity={clarity}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, pad, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, pad, { flex: 1 }, contentStyle]}>
          {header}
          {children}
        </View>
      )}
    </Backdrop>
  );
}

/** Round glass icon button. */
export function IconButton({
  icon,
  onPress,
  label,
  size = 44,
  tint,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  size?: number;
  tint?: string;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.9, motion.spring);
        tapLight();
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.spring);
      }}
    >
      <Animated.View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tint ?? (theme.mode === 'light' ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.14)'),
            borderWidth: 1,
            borderColor: theme.glass.border,
          },
          style,
        ]}
      >
        <Icon name={icon} size={size * 0.48} />
      </Animated.View>
    </Pressable>
  );
}

/** Title row with an optional back/close button. */
export function TopBar({
  title,
  onBack,
  close,
  right,
}: {
  title?: string;
  onBack?: () => void;
  close?: boolean;
  right?: ReactNode;
}) {
  return (
    <View style={styles.topBar}>
      <View style={{ width: 44 }}>
        {onBack !== undefined || close ? (
          <IconButton
            icon={close ? 'close' : 'back'}
            label={close ? 'Close' : 'Back'}
            onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
          />
        ) : null}
      </View>
      {title ? (
        <AppText variant="heading" align="center" style={{ flex: 1 }}>
          {title}
        </AppText>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      <View style={{ width: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/** Rounded text field that matches the clay style. */
export function Field(props: TextInputProps & { prefix?: string }) {
  const { theme } = useTheme();
  const { prefix, style, ...rest } = props;
  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: theme.mode === 'light' ? '#FFFFFF' : '#2E3458',
          boxShadow: `inset 2px 3px 6px rgba(28,35,64,0.12)`,
        },
      ]}
    >
      {prefix ? (
        <AppText variant="heading" muted style={{ marginRight: 6 }}>
          {prefix}
        </AppText>
      ) : null}
      <TextInput
        placeholderTextColor={theme.textMuted}
        {...rest}
        style={[{ flex: 1, fontFamily: fonts.bold, fontSize: 20, color: theme.text, paddingVertical: 14, outlineWidth: 0 }, style]}
      />
    </View>
  );
}

/** − value + stepper. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  suffix,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <View style={styles.stepper}>
      <IconButton icon="minus" label="Less" size={52} onPress={() => onChange(Math.max(min, value - step))} />
      <View style={{ alignItems: 'center', minWidth: 110 }}>
        <AppText variant="hero" numeric style={{ fontSize: 48, lineHeight: 56 }}>
          {value}
        </AppText>
        {suffix ? (
          <AppText variant="label" muted>
            {suffix}
          </AppText>
        ) : null}
      </View>
      <IconButton icon="plus" label="More" size={52} onPress={() => onChange(Math.min(max, value + step))} />
    </View>
  );
}

/** Small floating message. */
export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <Animated.View
      entering={FadeInDown.springify()}
      exiting={FadeOutUp}
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + 10 }]}
    >
      <AppText variant="bodyStrong" color={palette.ink} align="center">
        {message}
      </AppText>
    </Animated.View>
  );
}

/** Pill-shaped stat. */
export function Pill({ children, color }: { children: ReactNode; color?: string }) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: color ?? (theme.mode === 'light' ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.12)'),
      }}
    >
      {children}
    </View>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
      <AppText variant="label" muted>
        {children.toUpperCase()}
      </AppText>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  field: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, paddingHorizontal: 18 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: palette.sunny,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    boxShadow: '4px 8px 18px rgba(28,35,64,0.25), inset 3px 3px 6px rgba(255,255,255,0.6)',
    zIndex: 100,
  },
});
