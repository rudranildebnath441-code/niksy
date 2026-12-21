import { Canvas, Circle, LinearGradient, Path, vec } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { pad2 } from '../../domain/time';
import { palette } from '../../theme/tokens';
import { AppText } from '../AppText';

/** 3-minute urge-surfing timer: ride the wave as the craving rises, peaks and passes. */
export function UrgeSurf({ durationMs = 180_000, onProgress, onDone }: { durationMs?: number; onProgress: (p: number) => void; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width - 40, 480);
  const h = 170;
  const [left, setLeft] = useState(durationMs);
  const t = useSharedValue(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const el = Date.now() - start;
      const p = Math.min(1, el / durationMs);
      t.value = p;
      setLeft(Math.max(0, durationMs - el));
      onProgress(p);
      if (p >= 1) {
        clearInterval(id);
        onDone();
      }
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wave: rises to a peak at 40%, then falls away.
  const y = (x: number) => {
    const peak = 0.4;
    const k = x < peak ? x / peak : 1 - (x - peak) / (1 - peak);
    return h - 20 - Math.sin((k * Math.PI) / 2) * (h - 50);
  };
  const path = useMemo(() => {
    let d = `M0,${h}`;
    for (let i = 0; i <= 60; i++) d += ` L${(i / 60) * w},${y(i / 60)}`;
    return d + ` L${w},${h} Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);
  const cx = useDerivedValue(() => t.value * w);
  const cy = useDerivedValue(() => {
    const x = t.value;
    const peak = 0.4;
    const k = x < peak ? x / peak : 1 - (x - peak) / (1 - peak);
    return h - 20 - Math.sin((k * Math.PI) / 2) * (h - 50) - 14;
  });

  const p = 1 - left / durationMs;
  const msg = p < 0.3 ? "It's rising. That's normal." : p < 0.5 ? "This is the peak. Don't fight it, just watch it." : p < 0.8 ? "It's already passing." : 'Almost gone. You rode it out.';
  const s = Math.ceil(left / 1000);

  return (
    <View style={{ alignItems: 'center', gap: 14 }}>
      <AppText variant="hero" numeric align="center" style={{ fontSize: 52, lineHeight: 58 }}>
        {Math.floor(s / 60)}:{pad2(s % 60)}
      </AppText>
      <Canvas style={{ width: w, height: h }}>
        <Path path={path}>
          <LinearGradient start={vec(0, 0)} end={vec(0, h)} colors={[palette.sky, 'rgba(142,201,255,0.15)']} />
        </Path>
        <Circle cx={cx} cy={cy} r={12} color={palette.mint} />
      </Canvas>
      <AppText variant="heading" align="center" style={{ maxWidth: 320 }}>
        {msg}
      </AppText>
    </View>
  );
}
