import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import * as Notifications from 'expo-notifications';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initPurchases } from '../services/purchases';
import { rescheduleAll, setupNotifications, supported as notificationsSupported } from '../services/notifications';
import { useApp } from '../store/useApp';
import { ThemeProvider, useTheme } from '../theme/ThemeProvider';
import { refreshWidgets } from '../widget/widgetTask';

function ThemedStatusBar() {
  const { theme } = useTheme();
  return <StatusBar style={theme.mode === 'light' ? 'dark' : 'light'} />;
}

/** Wait for the persisted store to load before routing. */
function useHydrated(): boolean {
  const [done, setDone] = useState(useApp.persist.hasHydrated());
  useEffect(() => {
    const unsub = useApp.persist.onFinishHydration(() => setDone(true));
    setDone(useApp.persist.hasHydrated());
    return unsub;
  }, []);
  return done;
}

/** Keeps notifications, widgets and purchases in sync with the store. */
function useBackgroundSync() {
  useEffect(() => {
    setupNotifications();
    initPurchases((entitlement) => {
      const cur = useApp.getState().entitlement;
      // Never downgrade a preview unlock with a store answer in development.
      if (cur.source === 'preview' && !entitlement.active) return;
      useApp.getState().setEntitlement(entitlement);
    });

    const sync = () => {
      const s = useApp.getState();
      refreshWidgets();
      if (s.profile) rescheduleAll({ profile: s.profile, slips: s.slips, settings: s.settings, buddyName: s.buddyName });
    };
    sync();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = useApp.subscribe((s, prev) => {
      if (s.profile === prev.profile && s.slips === prev.slips && s.settings === prev.settings && s.buddyName === prev.buddyName) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(sync, 800);
    });

    // Tapping a notification opens the screen it names.
    const sub = notificationsSupported
      ? Notifications.addNotificationResponseReceivedListener((r) => {
          const url = r.notification.request.content.data?.url;
          if (typeof url === 'string') router.push(url as never);
        })
      : null;
    return () => {
      unsub();
      sub?.remove();
      if (timer) clearTimeout(timer);
    };
  }, []);
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });
  const hydrated = useHydrated();
  useBackgroundSync();
  if (!fontsLoaded || !hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedStatusBar />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' }, animation: 'fade' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="sos" />
            <Stack.Screen name="paywall" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="craving" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="checkin" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="milestone" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="goal" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="edit-plan" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="design" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
