import { Canvas, LinearGradient, Path, RoundedRect, vec } from '@shopify/react-native-skia';
import { View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { palette } from '../theme/tokens';
import { AppText } from './AppText';

/**
 * Small single-series charts. One hue each (no legend needed), marks in a mint
 * that passes 3:1 against the surface (#23896B on light, brand mint on dark),
 * labels in text ink, recessive baseline. Each chart has an accessibility label
 * that states the data, standing in for a table view.
 */
function useMark() {
  const { theme } = useTheme();
  return theme.mode === 'light' ? '#23896B' : palette.mint;
}

/** Cumulative area chart (money saved over time). */
export function AreaChart({
  values,
  width,
  height = 120,
  endLabel,
  startLabel,
  a11y,
}: {
  values: number[];
  width: number;
  height?: number;
  endLabel: string;
  startLabel: string;
  a11y: string;
}) {
  const { theme } = useTheme();
  const mark = useMark();
  const max = Math.max(1, ...values);
  const n = Math.max(2, values.length);
  const pts = values.map((v, i) => [(i / (n - 1)) * width, height - 4 - (v / max) * (height - 12)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  const area = `${line} L${pts[pts.length - 1]?.[0] ?? width},${height} L0,${height} Z`;
  return (
    <View accessible accessibilityLabel={a11y}>
      <Canvas style={{ width, height }}>
        <Path path={area}>
          <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={[`${mark}66`, `${mark}05`]} />
        </Path>
        <Path path={line} style="stroke" strokeWidth={2} strokeJoin="round" strokeCap="round" color={mark} />
        <Path path={`M0,${height - 0.5} H${width}`} style="stroke" strokeWidth={1} color={theme.textMuted} opacity={0.35} />
      </Canvas>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <AppText variant="label" muted>
          {startLabel}
        </AppText>
        <AppText variant="label" numeric>
          {endLabel}
        </AppText>
      </View>
    </View>
  );
}

/** Vertical bars, e.g. cravings by hour of day. Labels only the tallest bar. */
export function Bars({
  values,
  labels,
  width,
  height = 110,
  a11y,
}: {
  values: number[];
  labels: string[];
  width: number;
  height?: number;
  a11y: string;
}) {
  const { theme } = useTheme();
  const mark = useMark();
  const max = Math.max(1, ...values);
  const gap = 2;
  const bw = (width - gap * (values.length - 1)) / values.length;
  const top = values.indexOf(Math.max(...values));
  return (
    <View accessible accessibilityLabel={a11y}>
      <View style={{ height: 18 }}>
        {values[top] > 0 ? (
          <AppText variant="label" numeric style={{ position: 'absolute', left: Math.max(0, Math.min(width - 40, top * (bw + gap) - 8)) }}>
            {values[top]}
          </AppText>
        ) : null}
      </View>
      <Canvas style={{ width, height }}>
        {values.map((v, i) => {
          const h = v ? Math.max(4, (v / max) * (height - 2)) : 0;
          return h ? <RoundedRect key={i} x={i * (bw + gap)} y={height - h} width={bw} height={h} r={Math.min(4, bw / 2)} color={mark} /> : null;
        })}
        <Path path={`M0,${height - 0.5} H${width}`} style="stroke" strokeWidth={1} color={theme.textMuted} opacity={0.35} />
      </Canvas>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        {labels.map((l, i) => (
          <AppText key={i} variant="label" muted style={{ fontSize: 11 }}>
            {l}
          </AppText>
        ))}
      </View>
    </View>
  );
}

/** Horizontal bars with category names and counts, e.g. cravings by trigger. */
export function HBars({ rows, width, a11y }: { rows: { label: string; value: number }[]; width: number; a11y: string }) {
  const mark = useMark();
  const max = Math.max(1, ...rows.map((r) => r.value));
  const labelW = 118;
  const countW = 28;
  const barW = Math.max(40, width - labelW - countW);
  return (
    <View accessible accessibilityLabel={a11y} style={{ gap: 8 }}>
      {rows.map((r) => (
        <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <AppText variant="body" style={{ width: labelW }} numberOfLines={1}>
            {r.label}
          </AppText>
          <View style={{ width: barW, height: 14 }}>
            <View style={{ width: Math.max(4, (r.value / max) * barW), height: 14, borderRadius: 4, backgroundColor: mark }} />
          </View>
          <AppText variant="bodyStrong" numeric style={{ width: countW, textAlign: 'right' }}>
            {r.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}
