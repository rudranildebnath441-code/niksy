import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../components/AppText';
import { MoneyJar } from '../components/art/MoneyJar';
import { ClayButton, ClayChip } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Field, Screen, TopBar } from '../components/ui';
import { currencySymbol, formatMoney } from '../domain/progress';
import { useProgress } from '../hooks/useProgress';
import { useApp } from '../store/useApp';

const IDEAS = ['👟 Sneakers', '✈️ A trip', '🎧 Headphones', '🎮 A game', '🍣 Fancy dinner', '💆 Spa day'];

export default function GoalScreen() {
  const p = useProgress(60_000);
  const goal = useApp((s) => s.goal);
  const setGoal = useApp((s) => s.setGoal);
  const [name, setName] = useState(goal?.name ?? '');
  const [price, setPrice] = useState(goal ? String(goal.price) : '');
  if (!p) return null;
  const amount = Number(price.replace(',', '.')) || 0;
  const ok = name.trim().length > 0 && amount > 0;
  const daysNeeded = ok ? Math.max(0, Math.ceil((amount - p.moneySaved) / (p.profile.weeklyCost / 7))) : 0;

  return (
    <Screen clarity={p.clarity} header={<TopBar close title="Money jar" />}>
      <View style={{ alignItems: 'center' }}>
        <MoneyJar fill={ok ? p.moneySaved / amount : 0.3} size={150} />
      </View>
      <AppText variant="body" muted align="center">
        Pick a real reward. The jar fills with what you'd have spent on nicotine.
      </AppText>
      <GlassPanel readable>
        <AppText variant="label" muted>
          I'M SAVING FOR
        </AppText>
        <Field value={name} onChangeText={setName} placeholder="New sneakers" maxLength={28} accessibilityLabel="Goal name" />
        <View style={[styles.wrap, { marginTop: 12 }]}>
          {IDEAS.map((i) => (
            <ClayChip key={i} label={i} selected={name === i.slice(i.indexOf(' ') + 1)} onPress={() => setName(i.slice(i.indexOf(' ') + 1))} />
          ))}
        </View>
        <AppText variant="label" muted style={{ marginTop: 16 }}>
          IT COSTS
        </AppText>
        <Field
          value={price}
          onChangeText={(t) => setPrice(t.replace(/[^0-9.,]/g, ''))}
          prefix={currencySymbol(p.profile.currency)}
          keyboardType="decimal-pad"
          inputMode="decimal"
          placeholder="120"
          accessibilityLabel="Goal price"
        />
        {ok ? (
          <AppText variant="bodyStrong" align="center" style={{ marginTop: 12 }}>
            {daysNeeded === 0
              ? `You've already saved enough. Treat yourself!`
              : `${formatMoney(p.moneySaved, p.profile.currency)} saved so far · about ${daysNeeded} more nicotine-free days`}
          </AppText>
        ) : null}
      </GlassPanel>
      <ClayButton
        label="Save goal"
        size="lg"
        onPress={() => {
          if (!ok) return;
          setGoal({ name: name.trim(), price: amount });
          router.back();
        }}
        style={{ opacity: ok ? 1 : 0.45 }}
      />
      {goal ? <ClayButton label="Remove goal" color="#FFFFFF" onPress={() => { setGoal(null); router.back(); }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
