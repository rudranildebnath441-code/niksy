import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '../components/AppText';
import { Confetti } from '../components/art/Confetti';
import { Nimbi } from '../components/art/Nimbi';
import { ClayButton, ClayPlanPill } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Icon } from '../components/Icon';
import { Screen, Toast, TopBar } from '../components/ui';
import { addDays } from '../domain/time';
import { track } from '../services/analytics';
import { FALLBACK_OFFERS, loadOffers, purchase, restore, storeEnabled, type PlanId, type PlanOffer } from '../services/purchases';
import { LEGAL } from '../config';
import { useApp } from '../store/useApp';
import { palette } from '../theme/tokens';

const BENEFITS = [
  'Craving SOS with 4 tools and the smog-monster fight',
  'Live money saved, health timeline and insights',
  'Nimbi grows with you, plus quests, coins and shields',
  'Home-screen widgets and share cards',
];

export default function Paywall() {
  const { source } = useLocalSearchParams<{ source?: 'onboarding' | 'locked' | 'settings' }>();
  const setEntitlement = useApp((s) => s.setEntitlement);
  const buddyName = useApp((s) => s.buddyName);
  const [plan, setPlan] = useState<PlanId>('yearly');
  const [offers, setOffers] = useState<Record<PlanId, PlanOffer>>(FALLBACK_OFFERS);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [party, setParty] = useState(0);

  useEffect(() => {
    track('paywall_view', { source: source ?? 'locked' });
    loadOffers().then(setOffers);
  }, [source]);

  const yearly = offers.yearly;
  const monthly = offers.monthly;
  const trialEnd = addDays(new Date(), yearly.trialDays).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const close = () => {
    track('paywall_close', {});
    if (source === 'onboarding') router.replace('/sos');
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const buy = async () => {
    setBusy(true);
    const r = await purchase(plan);
    setBusy(false);
    if (r.ok) {
      setEntitlement(r.entitlement);
      track(plan === 'yearly' ? 'trial_start' : 'purchase', { plan } as never);
      setParty((p) => p + 1);
      setTimeout(() => router.replace('/home'), 1100);
    } else if (!r.cancelled) {
      setToast(r.message ?? 'Something went wrong.');
    }
  };

  const doRestore = async () => {
    setBusy(true);
    const r = await restore();
    setBusy(false);
    track('restore', { success: r.ok });
    if (r.ok) {
      setEntitlement(r.entitlement);
      router.replace('/home');
    } else setToast(r.message ?? 'Nothing to restore.');
  };

  return (
    <>
      <Screen clarity={0.85} header={<TopBar close onBack={close} />}>
        <View style={{ alignItems: 'center', marginTop: -24 }}>
          <Nimbi mood="joy" stage={5} size={168} hop={party} />
        </View>

        <Animated.View entering={FadeInDown.duration(400)}>
          <GlassPanel readable>
            <AppText variant="label" muted align="center">
              YOUR PLAN IS READY
            </AppText>
            <AppText variant="title" align="center" style={{ marginTop: 2 }}>
              Quit with {buddyName} by your side
            </AppText>
            <View style={{ gap: 10, marginTop: 16 }}>
              {BENEFITS.map((b) => (
                <View key={b} style={styles.benefit}>
                  <View style={styles.check}>
                    <Icon name="check" size={16} color={palette.ink} strokeWidth={3} />
                  </View>
                  <AppText variant="body" style={{ flex: 1 }}>
                    {b}
                  </AppText>
                </View>
              ))}
            </View>
          </GlassPanel>
        </Animated.View>

        <View style={{ gap: 18, marginTop: 8 }}>
          <ClayPlanPill
            title="Yearly"
            price={`${yearly.perMonthString}/mo`}
            note={`${yearly.priceString} a year · ${yearly.trialDays} days free`}
            badge="BEST VALUE"
            selected={plan === 'yearly'}
            onPress={() => setPlan('yearly')}
          />
          <ClayPlanPill
            title="Monthly"
            price={`${monthly.priceString}/mo`}
            note="No free trial"
            selected={plan === 'monthly'}
            onPress={() => setPlan('monthly')}
          />
        </View>

        <View style={{ marginTop: 8 }}>
          {busy ? (
            <ActivityIndicator size="large" color={palette.mint} style={{ height: 76 }} />
          ) : (
            <ClayButton
              label={plan === 'yearly' ? 'Start my free trial' : 'Subscribe'}
              size="lg"
              glow
              onPress={buy}
            />
          )}
        </View>

        <AppText variant="label" muted align="center" style={{ lineHeight: 19 }}>
          {plan === 'yearly'
            ? `Free until ${trialEnd}, then ${yearly.priceString} a year. Cancel anytime before then in your store account and you won't be charged.`
            : `${monthly.priceString} a month. Cancel anytime in your store account.`}
        </AppText>

        <View style={styles.links}>
          <Link label="Restore purchases" onPress={doRestore} />
          <Link label="Privacy" onPress={() => Linking.openURL(LEGAL.privacy)} />
          <Link label="Terms" onPress={() => Linking.openURL(LEGAL.terms)} />
        </View>

        {!storeEnabled ? (
          <AppText variant="label" muted align="center">
            Preview build: no real payment is taken.
          </AppText>
        ) : null}
      </Screen>
      <Confetti fire={party} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="link">
      <AppText variant="label" muted style={{ textDecorationLine: 'underline' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: palette.mint,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'inset 2px 2px 3px rgba(255,255,255,0.6), 1px 2px 4px rgba(28,35,64,0.18)',
  },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 22, marginTop: 4 },
});
