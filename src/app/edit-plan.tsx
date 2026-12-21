import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { ClayButton, ClayChip } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Field, Screen, Stepper, TopBar } from '../components/ui';
import { CURRENCIES, PRODUCT_OPTIONS, REASON_OPTIONS, TRIGGER_OPTIONS } from '../domain/options';
import { currencySymbol } from '../domain/progress';
import type { Product, Reason, Trigger } from '../domain/types';
import { useProgress } from '../hooks/useProgress';
import { useApp } from '../store/useApp';

export default function EditPlan() {
  const p = useProgress(60_000);
  const profile = useApp((s) => s.profile);
  const updateProfile = useApp((s) => s.updateProfile);
  const [products, setProducts] = useState<Product[]>(profile?.products ?? []);
  const [amounts, setAmounts] = useState(profile?.amounts ?? {});
  const [cost, setCost] = useState(String(profile?.weeklyCost ?? ''));
  const [currency, setCurrency] = useState(profile?.currency ?? 'USD');
  const [triggers, setTriggers] = useState<Trigger[]>(profile?.triggers ?? []);
  const [reasons, setReasons] = useState<Reason[]>(profile?.reasons ?? []);
  if (!p || !profile) return null;

  const weeklyCost = Number(cost.replace(',', '.')) || 0;
  const ok = products.length > 0 && weeklyCost > 0 && triggers.length > 0 && reasons.length > 0;
  const toggle = <T,>(list: T[], set: (v: T[]) => void, v: T) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <Screen clarity={p.clarity} header={<TopBar onBack={() => router.back()} title="Your plan" />}>
      <GlassPanel readable>
        <AppText variant="label" muted>
          WHAT YOU USED
        </AppText>
        <View style={styles.wrap}>
          {PRODUCT_OPTIONS.map((o) => (
            <ClayChip key={o.id} label={`${o.emoji}  ${o.label}`} selected={products.includes(o.id)} onPress={() => toggle(products, setProducts, o.id)} />
          ))}
        </View>
        {products.map((pr) => {
          const o = PRODUCT_OPTIONS.find((x) => x.id === pr)!;
          return (
            <View key={pr} style={{ marginTop: 14 }}>
              <AppText variant="bodyStrong" align="center">
                {o.unitQ}
              </AppText>
              <Stepper value={amounts[pr] ?? o.def} min={1} max={o.max} onChange={(v) => setAmounts((a) => ({ ...a, [pr]: v }))} />
            </View>
          );
        })}
      </GlassPanel>

      <GlassPanel blur={false} readable>
        <AppText variant="label" muted>
          WEEKLY COST
        </AppText>
        <Field value={cost} onChangeText={(t) => setCost(t.replace(/[^0-9.,]/g, ''))} prefix={currencySymbol(currency)} keyboardType="decimal-pad" inputMode="decimal" accessibilityLabel="Weekly cost" />
        <View style={styles.wrap}>
          {CURRENCIES.map((c) => (
            <ClayChip key={c} label={c} selected={currency === c} onPress={() => setCurrency(c)} />
          ))}
        </View>
      </GlassPanel>

      <GlassPanel blur={false} readable>
        <AppText variant="label" muted>
          CRAVING TRIGGERS
        </AppText>
        <View style={styles.wrap}>
          {TRIGGER_OPTIONS.map((t) => (
            <ClayChip key={t.id} label={`${t.emoji}  ${t.label}`} selected={triggers.includes(t.id)} onPress={() => toggle(triggers, setTriggers, t.id)} />
          ))}
        </View>
      </GlassPanel>

      <GlassPanel blur={false} readable>
        <AppText variant="label" muted>
          YOUR REASONS
        </AppText>
        <View style={styles.wrap}>
          {REASON_OPTIONS.map((r) => (
            <ClayChip key={r.id} label={`${r.emoji}  ${r.label}`} selected={reasons.includes(r.id)} onPress={() => toggle(reasons, setReasons, r.id)} />
          ))}
        </View>
      </GlassPanel>

      <AppText variant="label" muted align="center">
        Your quit date stays {new Date(profile.quitDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}. Money saved is recalculated with the new cost.
      </AppText>

      <ClayButton
        label="Save changes"
        size="lg"
        style={{ opacity: ok ? 1 : 0.45 }}
        onPress={() => {
          if (!ok) return;
          updateProfile({ products, amounts, weeklyCost, currency, triggers, reasons });
          router.back();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
});
