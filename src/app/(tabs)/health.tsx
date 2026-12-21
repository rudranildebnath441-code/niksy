import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { GlassPanel } from '../../components/GlassPanel';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/ui';
import { HEALTH_DISCLAIMER, HEALTH_TIMELINE } from '../../domain/health';
import { splitDuration } from '../../domain/time';
import { useProgress } from '../../hooks/useProgress';
import { palette } from '../../theme/tokens';

export default function Health() {
  const p = useProgress(30_000);
  if (!p) return null;
  const smoked = p.profile.products.includes('cigarettes');
  const steps = HEALTH_TIMELINE.filter((s) => smoked || !s.smokers || s.id === '3d');
  const at = p.streakMs;

  return (
    <Screen clarity={p.clarity} bottomInset={120}>
      <AppText variant="title">Health timeline</AppText>
      <AppText variant="body" muted>
        {smoked
          ? 'What generally happens after you stop. Times count from your current streak.'
          : 'What generally happens as nicotine withdrawal fades. Some steps are about stopping cigarettes and say so.'}
      </AppText>

      <View style={{ gap: 0 }}>
        {steps.map((s, i) => {
          const reached = at >= s.at;
          const next = !reached && (i === 0 || at >= steps[i - 1].at);
          const left = splitDuration(s.at - at);
          return (
            <View key={s.id} style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.dot, reached ? { backgroundColor: palette.mint } : next ? { backgroundColor: palette.sky } : null]}>
                  {reached ? <Icon name="check" size={14} color={palette.ink} strokeWidth={3} /> : null}
                </View>
                {i < steps.length - 1 ? <View style={[styles.line, reached ? { backgroundColor: palette.mint } : null]} /> : null}
              </View>
              <GlassPanel blur={false} readable padding={16} style={{ flex: 1, marginBottom: 12, opacity: reached || next ? 1 : 0.75 }}>
                <AppText variant="label" muted>
                  {s.label.toUpperCase()}
                  {reached ? ' · DONE' : next ? ` · IN ${left.days ? `${left.days}D ` : ''}${left.hours}H ${left.minutes}M` : ''}
                </AppText>
                <AppText variant="heading">{s.title}</AppText>
                <AppText variant="body" muted>
                  {s.body}
                </AppText>
                <AppText variant="label" muted style={{ marginTop: 6 }}>
                  Source: {s.source}
                </AppText>
              </GlassPanel>
            </View>
          );
        })}
      </View>

      <AppText variant="label" muted align="center" style={{ lineHeight: 19 }}>
        {HEALTH_DISCLAIMER}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  rail: { width: 28, alignItems: 'center' },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    boxShadow: 'inset 2px 2px 3px rgba(255,255,255,0.6), 1px 2px 4px rgba(28,35,64,0.18)',
  },
  line: { flex: 1, width: 3, backgroundColor: 'rgba(255,255,255,0.45)', marginTop: 2 },
});
