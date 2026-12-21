import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, Linking, Platform, Pressable, Share, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Nimbi } from '../../components/art/Nimbi';
import { ClayChip } from '../../components/Clay';
import { GlassPanel } from '../../components/GlassPanel';
import { Icon } from '../../components/Icon';
import { Field, Screen, SectionTitle, Stepper, Toast } from '../../components/ui';
import { HEALTH_DISCLAIMER } from '../../domain/health';
import { useProgress } from '../../hooks/useProgress';
import { manageSubscription, restore } from '../../services/purchases';
import { requestPermission, supported as notifSupported } from '../../services/notifications';
import { exportData, useApp, type ThemeSetting } from '../../store/useApp';
import { useTheme } from '../../theme/ThemeProvider';
import { palette } from '../../theme/tokens';
import { LEGAL, PLAY_URL, SUPPORT_EMAIL } from '../../config';

export default function You() {
  const p = useProgress(60_000);
  const s = useApp();
  const { theme } = useTheme();
  const [name, setName] = useState(s.buddyName);
  const [toast, setToast] = useState<string | null>(null);
  if (!p) return null;

  const confirm = (title: string, msg: string, onYes: () => void) => {
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (window.confirm(`${title}\n\n${msg}`)) onYes();
      return;
    }
    Alert.alert(title, msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onYes },
    ]);
  };

  return (
    <>
      <Screen clarity={p.clarity} bottomInset={120}>
        <AppText variant="title">You</AppText>

        {/* Buddy */}
        <GlassPanel readable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Nimbi mood={p.mood} stage={p.stage} size={84} />
            <View style={{ flex: 1, gap: 6 }}>
              <AppText variant="label" muted>
                YOUR BUDDY'S NAME
              </AppText>
              <Field
                value={name}
                onChangeText={setName}
                onBlur={() => s.setBuddyName(name)}
                onSubmitEditing={() => s.setBuddyName(name)}
                maxLength={16}
                returnKeyType="done"
                accessibilityLabel="Buddy name"
              />
            </View>
          </View>
        </GlassPanel>

        <SectionTitle>Your plan</SectionTitle>
        <GlassPanel blur={false} readable padding={6}>
          <Row label="Edit quit plan and costs" onPress={() => router.push('/edit-plan')} />
          <Row label="Money jar goal" value={s.goal ? s.goal.name : 'Not set'} onPress={() => router.push('/goal')} last />
        </GlassPanel>

        <SectionTitle>Reminders</SectionTitle>
        <GlassPanel blur={false} readable>
          <ToggleRow
            label="Notifications from Nimbi"
            value={s.settings.notifications}
            onChange={async (v) => {
              if (v && notifSupported) {
                const ok = await requestPermission();
                if (!ok) setToast('Turn on notifications for Niksy in your phone settings.');
              }
              s.updateSettings({ notifications: v });
            }}
          />
          <ToggleRow label="Heads-up before usual cravings" value={s.settings.cravingNudges} onChange={(v) => s.updateSettings({ cravingNudges: v })} />
          <AppText variant="bodyStrong" style={{ marginTop: 10 }}>
            Morning line at {String(s.settings.morningHour).padStart(2, '0')}:{String(s.settings.morningMinute).padStart(2, '0')}
          </AppText>
          <Stepper value={s.settings.morningHour} min={5} max={12} onChange={(h) => s.updateSettings({ morningHour: h })} suffix="hour" />
          <AppText variant="bodyStrong" style={{ marginTop: 10 }}>
            Quiet hours
          </AppText>
          <View style={styles.wrap}>
            {[
              [21, 7],
              [22, 7],
              [23, 8],
            ].map(([a, b]) => (
              <ClayChip
                key={a}
                label={`${a}:00 – ${b}:00`}
                selected={s.settings.quietStartHour === a && s.settings.quietEndHour === b}
                onPress={() => s.updateSettings({ quietStartHour: a, quietEndHour: b })}
              />
            ))}
          </View>
          <AppText variant="label" muted style={{ marginTop: 8 }}>
            Three a day at most, never in quiet hours.
          </AppText>
        </GlassPanel>

        <SectionTitle>Look</SectionTitle>
        <View style={styles.wrap}>
          {(['system', 'light', 'dark'] as ThemeSetting[]).map((t) => (
            <ClayChip key={t} label={t[0].toUpperCase() + t.slice(1)} selected={s.settings.theme === t} onPress={() => s.updateSettings({ theme: t })} />
          ))}
        </View>

        <SectionTitle>Subscription</SectionTitle>
        <GlassPanel blur={false} readable padding={6}>
          <Row
            label="Plan"
            value={s.entitlement.active ? `${s.entitlement.plan === 'monthly' ? 'Monthly' : 'Yearly'}${s.entitlement.source === 'preview' ? ' (preview)' : ''}` : 'Free'}
          />
          <Row
            label="Manage subscription"
            onPress={async () => {
              const ok = await manageSubscription();
              if (!ok) Linking.openURL('https://play.google.com/store/account/subscriptions');
            }}
          />
          <Row
            label="Restore purchases"
            onPress={async () => {
              const r = await restore();
              if (r.ok) {
                s.setEntitlement(r.entitlement);
                setToast('Purchases restored.');
              } else setToast(r.message ?? 'Nothing to restore.');
            }}
            last
          />
        </GlassPanel>

        <SectionTitle>Your data</SectionTitle>
        <GlassPanel blur={false} readable padding={6}>
          <Row
            label="Export my data"
            onPress={async () => {
              const json = JSON.stringify(exportData(), null, 2);
              try {
                await Share.share({ message: json, title: 'Niksy data' });
              } catch {
                setToast('Could not open the share sheet.');
              }
            }}
          />
          <Row
            label="Delete all my data"
            danger
            onPress={() =>
              confirm('Delete everything?', 'Your plan, progress, coins and history will be erased from this phone. This cannot be undone.', () => {
                s.resetAll();
                router.replace('/onboarding');
              })
            }
            last
          />
        </GlassPanel>
        <AppText variant="label" muted>
          Everything stays on this phone. No account, no cloud.
        </AppText>

        <SectionTitle>About</SectionTitle>
        <GlassPanel blur={false} readable padding={6}>
          <Row label="Rate Niksy" onPress={() => Linking.openURL(PLAY_URL)} />
          <Row label="Contact us" value={SUPPORT_EMAIL} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
          <Row label="Privacy policy" onPress={() => Linking.openURL(LEGAL.privacy)} />
          <Row label="Terms" onPress={() => Linking.openURL(LEGAL.terms)} last />
        </GlassPanel>
        <AppText variant="label" muted style={{ lineHeight: 19 }}>
          {HEALTH_DISCLAIMER} Niksy is for adults 18+. If you feel unwell or very low, contact a doctor or local emergency services.
        </AppText>
        <AppText variant="label" muted align="center" style={{ color: theme.textMuted }}>
          Niksy 1.0 · made with fresh air
        </AppText>
      </Screen>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

function Row({ label, value, onPress, last, danger }: { label: string; value?: string; onPress?: () => void; last?: boolean; danger?: boolean }) {
  const content: ReactNode = (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <AppText variant="bodyStrong" color={danger ? '#8A6BE0' : undefined} style={{ flex: 1 }}>
        {label}
      </AppText>
      {value ? (
        <AppText variant="body" muted numberOfLines={1} style={{ maxWidth: '50%' }}>
          {value}
        </AppText>
      ) : null}
      {onPress ? <Icon name="chevron" size={18} /> : null}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[styles.row, { paddingHorizontal: 0 }]}>
      <AppText variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </AppText>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: palette.mint, false: 'rgba(120,120,150,0.4)' }} thumbColor="#FFFFFF" accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 14, minHeight: 52 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(120,120,150,0.3)' },
});
