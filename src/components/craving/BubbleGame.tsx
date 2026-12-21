import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  ZoomIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { tapLight } from '../../theme/haptics';
import { palette } from '../../theme/tokens';
import { AppText } from '../AppText';

const GOAL = 20;
const COLORS = [palette.sky, palette.mint, palette.lavender, palette.peach];

type Bubble = { id: number; x: number; size: number; color: string; duration: number };

/** Pop 20 bubbles as they float up. */
export function BubbleGame({ onProgress, onDone }: { onProgress: (p: number) => void; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const areaW = Math.min(width - 36, 520);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [popped, setPopped] = useState(0);
  const nextId = useRef(0);

  useEffect(() => {
    const spawn = () => {
      const size = 54 + Math.random() * 34;
      setBubbles((b) => [
        ...b.slice(-14),
        {
          id: nextId.current++,
          x: Math.random() * (areaW - size),
          size,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          duration: 4200 + Math.random() * 2200,
        },
      ]);
    };
    spawn();
    const id = setInterval(spawn, 650);
    return () => clearInterval(id);
  }, [areaW]);

  const pop = (id: number) => {
    tapLight();
    setBubbles((b) => b.filter((x) => x.id !== id));
    setPopped((n) => {
      const v = n + 1;
      onProgress(Math.min(1, v / GOAL));
      if (v === GOAL) setTimeout(onDone, 250);
      return v;
    });
  };
  const gone = (id: number) => setBubbles((b) => b.filter((x) => x.id !== id));

  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <AppText variant="heading" numeric align="center">
        {popped} / {GOAL} popped
      </AppText>
      <View style={[styles.area, { width: areaW }]}>
        {bubbles.map((b) => (
          <FloatingBubble key={b.id} b={b} onPop={() => pop(b.id)} onGone={() => gone(b.id)} />
        ))}
      </View>
    </View>
  );
}

const AREA_H = 360;

function FloatingBubble({ b, onPop, onGone }: { b: Bubble; onPop: () => void; onGone: () => void }) {
  const y = useSharedValue(AREA_H);
  useEffect(() => {
    y.value = withTiming(-b.size, { duration: b.duration, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(onGone)();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View entering={ZoomIn.duration(200)} exiting={FadeOut.duration(120)} style={[{ position: 'absolute', left: b.x, top: 0 }, style]}>
      {/* The touch responder fires the moment a finger lands, even on a moving bubble. */}
      <View
        onStartShouldSetResponder={() => true}
        onResponderGrant={onPop}
        accessibilityRole="button"
        accessibilityLabel="Bubble"
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={onPop}
        style={{
          width: b.size,
          height: b.size,
          borderRadius: b.size,
          backgroundColor: b.color,
          opacity: 0.92,
          boxShadow: 'inset 6px 6px 10px rgba(255,255,255,0.75), inset -6px -8px 12px rgba(28,35,64,0.15), 2px 6px 12px rgba(0,0,0,0.2)',
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  area: { height: AREA_H, overflow: 'hidden', borderRadius: 28 },
});
