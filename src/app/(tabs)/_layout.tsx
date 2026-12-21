import { BlurView } from 'expo-blur';
import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../../components/AppText';
import { Icon, type IconName } from '../../components/Icon';
import { useApp } from '../../store/useApp';
import { deviceSupportsBlur } from '../../theme/blurSupport';
import { tapSelect } from '../../theme/haptics';
import { useTheme } from '../../theme/ThemeProvider';
import { palette } from '../../theme/tokens';

const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Today', icon: 'home' },
  progress: { label: 'Progress', icon: 'progress' },
  health: { label: 'Health', icon: 'health' },
  you: { label: 'You', icon: 'you' },
};

export default function TabsLayout() {
  const onboarded = useApp((s) => s.profile !== null);
  const entitled = useApp((s) => s.entitlement.active);
  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!entitled) return <Redirect href="/sos" />;

  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="health" />
      <Tabs.Screen name="you" />
    </Tabs>
  );
}

function GlassTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const blur = deviceSupportsBlur();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.bar, { borderColor: theme.glass.border, boxShadow: '0px 12px 40px rgba(28,35,64,0.18)' }]}>
        {blur ? (
          <BlurView intensity={60} tint={theme.mode === 'light' ? 'light' : 'dark'} blurMethod="dimezisBlurViewSdk31Plus" style={StyleSheet.absoluteFill} />
        ) : null}
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.mode === 'light' ? `rgba(255,255,255,${blur ? 0.42 : 0.85})` : `rgba(30,34,60,${blur ? 0.45 : 0.9})` },
          ]}
        />
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const tab = TABS[route.name];
          if (!tab) return null;
          return (
            <TabButton
              key={route.key}
              label={tab.label}
              icon={tab.icon}
              focused={focused}
              onPress={() => {
                tapSelect();
                if (!focused) navigateToTab(route.key);
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabButton({ label, icon, focused, onPress }: { label: string; icon: IconName; focused: boolean; onPress: () => void }) {
  const { theme } = useTheme();
  const pill = useAnimatedStyle(() => ({
    opacity: withSpring(focused ? 1 : 0),
    transform: [{ scale: withSpring(focused ? 1 : 0.6, { damping: 14, stiffness: 220 }) }],
  }));
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label} onPress={onPress} style={styles.tab}>
      <Animated.View style={[styles.pill, pill]} />
      <Icon name={icon} size={24} color={focused ? palette.ink : theme.textMuted} />
      <AppText variant="label" color={focused ? palette.ink : theme.textMuted} style={{ fontSize: 11 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 520,
    borderRadius: 30,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 6,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 2 },
  pill: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    left: 6,
    right: 6,
    borderRadius: 22,
    backgroundColor: palette.mint,
    boxShadow: 'inset 3px 4px 6px rgba(255,255,255,0.6), inset -3px -4px 8px rgba(28,35,64,0.15)',
  },
});
