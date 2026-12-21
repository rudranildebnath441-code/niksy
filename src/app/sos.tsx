import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { Nimbi } from '../components/art/Nimbi';
import { ClayButton } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Icon } from '../components/Icon';
import { Screen } from '../components/ui';
import { formatMoney } from '../domain/progress';
import { pad2, splitDuration } from '../domain/time';
import { useProgress } from '../hooks/useProgress';
import { useApp } from '../store/useApp';
import { palette } from '../theme/tokens';

/**
 * Free craving-SOS mode (SPEC section 2): shown when the paywall is closed.
 * Timer, money saved and the breathing tool stay free; the rest is locked.
 */
export default function Sos() {
  const p = useProgress();
  const buddyName = useApp((s) => s.buddyName);
  if (!p) return null;
  const t = splitDuration(p.beforeQuit ? p.msToQuit : p.streakMs);

  return (
    <Screen clarity={p.clarity}>
      <View style={{ alignItems: 'center' }}>
        <Nimbi mood={p.mood} stage={p.stage} size={150} />
      </View>
      <GlassPanel readable>
        <AppText variant="label" muted align="center">
          {p.beforeQuit ? 'QUIT DAY IN' : 'NICOTINE-FREE FOR'}
        </AppText>
        <AppText variant="hero" numeric align="center" style={{ fontSize: 44, lineHeight: 52 }}>
          {t.days}d {pad2(t.hours)}h {pad2(t.minutes)}m
        </AppText>
        <AppText variant="bodyStrong" align="center" numeric>
          {formatMoney(p.moneySaved, p.profile.currency)} saved
        </AppText>
      </GlassPanel>

      <ClayButton
        label="I'm craving"
        size="lg"
        glow
        onPress={() => router.push({ pathname: '/craving', params: { free: '1' } })}
        accessibilityHint="Opens 60-second breathing"
      />
      <AppText variant="body" muted align="center">
        Breathing with {buddyName} is always free.
      </AppText>

      <GlassPanel blur={false} readable>
        <View style={styles.lockRow}>
          <Icon name="lock" size={22} />
          <AppText variant="heading">Unlock your full plan</AppText>
        </View>
        <AppText variant="body" muted style={{ marginTop: 6 }}>
          Urge surfing, the smog-monster fight, check-ins, insights, the health timeline, quests and widgets.
        </AppText>
        <ClayButton
          label="See plans"
          color={palette.peach}
          style={{ marginTop: 14 }}
          onPress={() => router.push({ pathname: '/paywall', params: { source: 'locked' } })}
        />
      </GlassPanel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
