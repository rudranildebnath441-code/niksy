import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../components/AppText';
import { Nimbi } from '../components/art/Nimbi';
import { Backdrop } from '../components/Backdrop';
import { ClayButton, ClayChip } from '../components/Clay';
import { GlassPanel } from '../components/GlassPanel';
import { Field, IconButton, Stepper } from '../components/ui';
import type { BuddyMood } from '../domain/buddy';
import {
  CURRENCIES,
  PRODUCT_OPTIONS,
  REASON_OPTIONS,
  TRIGGER_OPTIONS,
  YEARS_OPTIONS,
  guessCurrency,
  reasonLabel,
  triggerLabel,
} from '../domain/options';
import { currencySymbol, formatMoney, yearlySavings } from '../domain/progress';
import { addDays, startOfDay } from '../domain/time';
import type { Product, QuitMethod, Reason, Trigger, UsageYears } from '../domain/types';
import { track } from '../services/analytics';
import { requestPermission, supported as notificationsSupported } from '../services/notifications';
import { useApp } from '../store/useApp';
import { tapLight } from '../theme/haptics';
import { useTheme } from '../theme/ThemeProvider';
import { motion, palette } from '../theme/tokens';

const STEPS = [
  'welcome',
  'products',
  'amounts',
  'cost',
  'years',
  'triggers',
  'reasons',
  'method',
  'date',
  'notifications',
  'building',
  'plan',
] as const;
type StepName = (typeof STEPS)[number];

type QuitWhen = 'now' | 'tomorrow' | 'custom';

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const completeOnboarding = useApp((s) => s.completeOnboarding);
  const buddyName = useApp((s) => s.buddyName);

  const [step, setStep] = useState(0);
  const [hop, setHop] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [amounts, setAmounts] = useState<Partial<Record<Product, number>>>({});
  const [cost, setCost] = useState('');
  const [currency, setCurrency] = useState(guessCurrency);
  const [years, setYears] = useState<UsageYears | null>(null);
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [method, setMethod] = useState<QuitMethod | null>(null);
  const [taperWeeks, setTaperWeeks] = useState(3);
  const [taperBaseline, setTaperBaseline] = useState(12);
  const [quitWhen, setQuitWhen] = useState<QuitWhen>('now');
  const [customDays, setCustomDays] = useState(3);
  const [createdAt] = useState(() => new Date().toISOString());

  const name: StepName = STEPS[step];
  const weeklyCost = Number(cost.replace(',', '.')) || 0;

  useEffect(() => {
    track('onboarding_step', { step, name });
  }, [step, name]);

  const quitDate = useMemo(() => {
    const now = new Date();
    if (method === 'taper') {
      const d = startOfDay(addDays(now, taperWeeks * 7));
      d.setHours(9, 0, 0, 0);
      return d;
    }
    if (quitWhen === 'now') return now;
    const d = startOfDay(addDays(now, quitWhen === 'tomorrow' ? 1 : customDays));
    d.setHours(7, 0, 0, 0);
    return d;
  }, [method, taperWeeks, quitWhen, customDays]);

  const react = () => {
    setHop((h) => h + 1);
    tapLight();
  };
  const toggle = <T,>(list: T[], set: (v: T[]) => void, v: T) => {
    react();
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };

  const canNext: Record<StepName, boolean> = {
    welcome: true,
    products: products.length > 0,
    amounts: products.every((p) => (amounts[p] ?? 0) > 0),
    cost: weeklyCost > 0,
    years: years !== null,
    triggers: triggers.length > 0,
    reasons: reasons.length > 0,
    method: method !== null,
    date: true,
    notifications: true,
    building: false,
    plan: true,
  };

  const next = () => {
    if (name === 'products') {
      // Pre-fill sensible amounts for newly picked products.
      setAmounts((a) => {
        const out = { ...a };
        for (const p of products) if (!out[p]) out[p] = PRODUCT_OPTIONS.find((o) => o.id === p)!.def;
        return out;
      });
    }
    if (name === 'plan') return finish();
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    completeOnboarding({
      products,
      amounts,
      weeklyCost,
      currency,
      years: years ?? '1to3',
      triggers,
      reasons,
      method: method ?? 'stop',
      taperWeeks,
      taperBaseline,
      quitDate: quitDate.toISOString(),
      createdAt,
    });
    track('onboarding_complete', {});
    router.replace({ pathname: '/paywall', params: { source: 'onboarding' } });
  };

  // The building step advances by itself.
  useEffect(() => {
    if (name !== 'building') return;
    const id = setTimeout(() => setStep((s) => s + 1), 2600);
    return () => clearTimeout(id);
  }, [name]);

  const mood: BuddyMood =
    name === 'welcome' ? 'happy' : name === 'plan' ? 'joy' : name === 'triggers' ? 'nervous' : name === 'building' ? 'happy' : 'okay';
  const clarity = Math.min(1, step / (STEPS.length - 1));
  const showProgress = name !== 'welcome' && name !== 'building';

  return (
    <Backdrop clarity={clarity * 0.8}>
      <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
        {/* Header: back + progress */}
        <View style={styles.header}>
          <View style={{ width: 44 }}>
            {step > 0 && name !== 'building' ? <IconButton icon="back" label="Back" onPress={back} /> : null}
          </View>
          {showProgress ? <ProgressBar value={step / (STEPS.length - 1)} /> : <View style={{ flex: 1 }} />}
          <View style={{ width: 44 }} />
        </View>

        {/* Nimbi */}
        {name !== 'welcome' && name !== 'plan' ? (
          <View style={{ alignItems: 'center', marginTop: -4 }}>
            <Nimbi mood={mood} stage={Math.floor(step / 2)} size={name === 'building' ? 190 : 112} hop={hop} />
          </View>
        ) : null}

        <Animated.View
          key={name}
          entering={FadeInRight.duration(320).easing(Easing.out(Easing.cubic))}
          exiting={FadeOutLeft.duration(180)}
          style={{ flex: 1 }}
        >
          {name === 'welcome' && (
            <View style={styles.center}>
              <Nimbi mood="happy" stage={3} size={230} hop={hop} />
              <AppText variant="label" muted align="center" style={{ marginTop: 8 }}>
                HI, I'M {buddyName.toUpperCase()}
              </AppText>
              <AppText variant="hero" align="center" style={{ fontSize: 40, lineHeight: 46, marginTop: 6 }}>
                Quit nicotine.{'\n'}Keep the fun.
              </AppText>
              <AppText variant="body" muted align="center" style={{ marginTop: 12, maxWidth: 330 }}>
                Quit vaping and pouches without shame. See the money you save, get through cravings, and stay quit.
              </AppText>
            </View>
          )}

          {name === 'products' && (
            <Question title="What do you use?" hint="Pick everything that applies.">
              <View style={styles.wrap}>
                {PRODUCT_OPTIONS.map((p) => (
                  <ClayChip
                    key={p.id}
                    label={`${p.emoji}  ${p.label}`}
                    selected={products.includes(p.id)}
                    onPress={() => toggle(products, setProducts, p.id)}
                  />
                ))}
              </View>
            </Question>
          )}

          {name === 'amounts' && (
            <Question title="How much, usually?" hint="A rough guess is fine. You can change it later.">
              <View style={{ gap: 14 }}>
                {products.map((p) => {
                  const o = PRODUCT_OPTIONS.find((x) => x.id === p)!;
                  return (
                    <GlassPanel key={p} blur={false} readable padding={16}>
                      <AppText variant="bodyStrong" align="center">
                        {o.emoji} {o.unitQ}
                      </AppText>
                      <View style={{ marginTop: 8 }}>
                        <Stepper
                          value={amounts[p] ?? o.def}
                          min={1}
                          max={o.max}
                          onChange={(v) => {
                            react();
                            setAmounts((a) => ({ ...a, [p]: v }));
                          }}
                        />
                      </View>
                    </GlassPanel>
                  );
                })}
              </View>
            </Question>
          )}

          {name === 'cost' && (
            <Question title="What does it cost you each week?" hint="All of it together.">
              <Field
                testID="cost-input"
                prefix={currencySymbol(currency)}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0"
                value={cost}
                onChangeText={(t) => setCost(t.replace(/[^0-9.,]/g, ''))}
                autoFocus={Platform.OS !== 'web'}
              />
              <View style={[styles.wrap, { marginTop: 14 }]}>
                {CURRENCIES.map((c) => (
                  <ClayChip key={c} label={c} selected={currency === c} onPress={() => setCurrency(c)} />
                ))}
              </View>
              {weeklyCost > 0 ? (
                <Animated.View entering={FadeIn}>
                  <AppText variant="bodyStrong" align="center" style={{ marginTop: 18 }}>
                    That's {formatMoney(yearlySavings(weeklyCost), currency, { cents: false })} a year. Oof.
                  </AppText>
                </Animated.View>
              ) : null}
            </Question>
          )}

          {name === 'years' && (
            <Question title="How long have you used nicotine?">
              <View style={{ gap: 12 }}>
                {YEARS_OPTIONS.map((y) => (
                  <ClayChip
                    key={y.id}
                    label={y.label}
                    selected={years === y.id}
                    onPress={() => {
                      react();
                      setYears(y.id);
                    }}
                  />
                ))}
              </View>
            </Question>
          )}

          {name === 'triggers' && (
            <Question title="When do cravings hit?" hint="I'll send a heads-up before your usual times.">
              <View style={styles.wrap}>
                {TRIGGER_OPTIONS.map((t) => (
                  <ClayChip
                    key={t.id}
                    label={`${t.emoji}  ${t.label}`}
                    selected={triggers.includes(t.id)}
                    onPress={() => toggle(triggers, setTriggers, t.id)}
                  />
                ))}
              </View>
            </Question>
          )}

          {name === 'reasons' && (
            <Question title="Why do you want to quit?" hint="I'll remind you when it gets hard.">
              <View style={styles.wrap}>
                {REASON_OPTIONS.map((r) => (
                  <ClayChip
                    key={r.id}
                    label={`${r.emoji}  ${r.label}`}
                    selected={reasons.includes(r.id)}
                    onPress={() => toggle(reasons, setReasons, r.id)}
                  />
                ))}
              </View>
            </Question>
          )}

          {name === 'method' && (
            <Question title="How do you want to quit?">
              <View style={{ gap: 12 }}>
                <ChoiceCard
                  title="Stop completely"
                  body="Pick a quit day and stop then. Cleanest break."
                  selected={method === 'stop'}
                  onPress={() => {
                    react();
                    setMethod('stop');
                  }}
                />
                <ChoiceCard
                  title="Cut down first"
                  body="A daily allowance that shrinks over 2 to 4 weeks, down to zero."
                  selected={method === 'taper'}
                  onPress={() => {
                    react();
                    setMethod('taper');
                  }}
                />
              </View>
              {method === 'taper' ? (
                <Animated.View entering={FadeIn} style={{ gap: 12, marginTop: 16 }}>
                  <View style={styles.wrap}>
                    {[2, 3, 4].map((w) => (
                      <ClayChip key={w} label={`${w} weeks`} selected={taperWeeks === w} onPress={() => setTaperWeeks(w)} />
                    ))}
                  </View>
                  <AppText variant="bodyStrong" align="center">
                    Times a day you use now
                  </AppText>
                  <Stepper value={taperBaseline} onChange={setTaperBaseline} min={1} max={100} />
                </Animated.View>
              ) : null}
            </Question>
          )}

          {name === 'date' && (
            <Question
              title={method === 'taper' ? 'Your quit day' : 'Pick your quit day'}
              hint={method === 'taper' ? `After ${taperWeeks} weeks of cutting down.` : 'Starting today is great. So is a fresh start soon.'}
            >
              {method !== 'taper' ? (
                <View style={{ gap: 12 }}>
                  <View style={styles.wrap}>
                    <ClayChip label="Right now" selected={quitWhen === 'now'} onPress={() => setQuitWhen('now')} />
                    <ClayChip label="Tomorrow" selected={quitWhen === 'tomorrow'} onPress={() => setQuitWhen('tomorrow')} />
                    <ClayChip label="Another day" selected={quitWhen === 'custom'} onPress={() => setQuitWhen('custom')} />
                  </View>
                  {quitWhen === 'custom' ? (
                    <Stepper value={customDays} onChange={setCustomDays} min={2} max={30} suffix="days from now" />
                  ) : null}
                </View>
              ) : null}
              <GlassPanel blur={false} readable style={{ marginTop: 18 }}>
                <AppText variant="label" muted align="center">
                  QUIT DAY
                </AppText>
                <AppText variant="title" align="center">
                  {quitWhen === 'now' && method !== 'taper'
                    ? 'Today, starting now'
                    : quitDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </AppText>
              </GlassPanel>
            </Question>
          )}

          {name === 'notifications' && (
            <Question
              title="Can I nudge you before cravings?"
              hint={`I'll send a heads-up 10 minutes before your usual craving times, a morning line, and milestone cheers. Three a day at most, never at night.`}
            >
              <View style={{ gap: 12, marginTop: 8 }}>
                <ClayButton
                  label="Yes, nudge me"
                  onPress={async () => {
                    if (notificationsSupported) await requestPermission();
                    next();
                  }}
                />
                <ClayButton label="Maybe later" color={palette.cloud} onPress={next} />
              </View>
            </Question>
          )}

          {name === 'building' && <Building />}

          {name === 'plan' && (
            <PlanSummary
              yearly={formatMoney(yearlySavings(weeklyCost), currency, { cents: false })}
              quitDate={quitDate}
              now={quitWhen === 'now' && method !== 'taper'}
              triggers={triggers.slice(0, 3).map(triggerLabel)}
              reasons={reasons.map(reasonLabel)}
              taper={method === 'taper' ? taperWeeks : null}
            />
          )}
        </Animated.View>

        {name !== 'notifications' && name !== 'building' ? (
          <ClayButton
            label={name === 'welcome' ? "Let's go" : name === 'plan' ? 'Start my plan' : 'Continue'}
            size="lg"
            glow={name === 'welcome' || name === 'plan'}
            onPress={canNext[name] ? next : undefined}
            style={{ opacity: canNext[name] ? 1 : 0.45, alignSelf: 'stretch' }}
          />
        ) : null}
      </View>
    </Backdrop>
  );
}

function ProgressBar({ value }: { value: number }) {
  const w = useSharedValue(0);
  useEffect(() => {
    w.value = withSpring(value, { damping: 18, stiffness: 140 });
  }, [value, w]);
  const style = useAnimatedStyle(() => ({ width: `${Math.round(w.value * 100)}%` }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, style]} />
    </View>
  );
}

function Question({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <AppText variant="title" align="center">
        {title}
      </AppText>
      {hint ? (
        <AppText variant="body" muted align="center">
          {hint}
        </AppText>
      ) : null}
      <View style={{ marginTop: 18 }}>{children}</View>
    </View>
  );
}

function ChoiceCard({ title, body, selected, onPress }: { title: string; body: string; selected: boolean; onPress: () => void }) {
  return (
    <ClayChoice selected={selected} onPress={onPress}>
      <AppText variant="heading" color={palette.ink}>
        {title}
      </AppText>
      <AppText variant="body" color={palette.ink} style={{ opacity: 0.75 }}>
        {body}
      </AppText>
    </ClayChoice>
  );
}

function ClayChoice({ selected, onPress, children }: { selected: boolean; onPress: () => void; children: React.ReactNode }) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(motion.pressScale, motion.spring))}
      onPressOut={() => (scale.value = withSpring(1, motion.spring))}
    >
      <Animated.View
        style={[
          {
            padding: 20,
            borderRadius: 28,
            backgroundColor: selected ? palette.mint : '#FFFFFF',
            boxShadow: `${theme.clay.outerShadow}, ${theme.clay.innerLight}, ${theme.clay.innerShade}`,
          },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

function Building() {
  const lines = ['Reading your triggers', 'Counting your savings', 'Planning your first week', 'Fluffing Nimbi'];
  const [i, setI] = useState(0);
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.cubic) });
    const id = setInterval(() => setI((x) => Math.min(lines.length - 1, x + 1)), 600);
    return () => clearInterval(id);
  }, [p, lines.length]);
  const style = useAnimatedStyle(() => ({ width: `${Math.round(p.value * 100)}%` }));
  return (
    <View style={{ alignItems: 'center', gap: 14, marginTop: 10 }}>
      <AppText variant="title" align="center">
        Building your plan
      </AppText>
      <View style={[styles.track, { width: '80%', flex: 0 }]}>
        <Animated.View style={[styles.fill, style]} />
      </View>
      <Animated.View key={i} entering={FadeIn}>
        <AppText variant="bodyStrong" muted align="center">
          {lines[i]}…
        </AppText>
      </Animated.View>
    </View>
  );
}

function PlanSummary(props: {
  yearly: string;
  quitDate: Date;
  now: boolean;
  triggers: string[];
  reasons: string[];
  taper: number | null;
}) {
  return (
    <View style={{ gap: 14, flex: 1 }}>
      <View style={{ alignItems: 'center' }}>
        <Nimbi mood="joy" stage={4} size={130} />
      </View>
      <GlassPanel readable>
        <AppText variant="label" muted align="center">
          YOUR PLAN IS READY · YOU'LL SAVE
        </AppText>
        <AppText variant="hero" numeric align="center" color={undefined} testID="plan-yearly">
          {props.yearly}
        </AppText>
        <AppText variant="bodyStrong" muted align="center">
          in your first year
        </AppText>
      </GlassPanel>
      <GlassPanel blur={false} readable padding={18}>
        <PlanRow label="Quit day" value={props.now ? 'Today' : props.quitDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} />
        {props.taper ? <PlanRow label="Cut down" value={`${props.taper} weeks, down to zero`} /> : null}
        <PlanRow label="Top triggers" value={props.triggers.join(', ')} />
        <PlanRow label="Your why" value={props.reasons.join(', ')} last />
      </GlassPanel>
    </View>
  );
}

function PlanRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderColor: 'rgba(28,35,64,0.15)' }}>
      <AppText variant="body" muted>
        {label}
      </AppText>
      <AppText variant="bodyStrong" style={{ flex: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, gap: 10, maxWidth: 560, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.45)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5, backgroundColor: palette.mint },
});
