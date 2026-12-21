import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { palette } from '../theme/tokens';
import { AppText } from './AppText';
import { Nimbi } from './art/Nimbi';
import { SkyBackground } from './SkyBackground';

/**
 * Story-format milestone card (9:16) exported as an image.
 * "30 days nicotine-free, $214 saved", app name small at the bottom.
 */
type Props = {
  headline: string;
  saved: string;
  buddyName: string;
  stage: number;
  width: number;
  ref?: Ref<ComponentRef<typeof View>>;
};

export function ShareCard({ headline, saved, buddyName, stage, width, ref }: Props) {
    const height = (width * 16) / 9;
    return (
      <View ref={ref} collapsable={false} style={[styles.card, { width, height }]}>
        <View style={StyleSheet.absoluteFill}>
          <SkyBackground clarity={0.9} />
        </View>
        <View style={styles.inner}>
          <Nimbi mood="joy" stage={stage} size={width * 0.62} />
          <AppText variant="hero" align="center" color={palette.ink} style={{ fontSize: width * 0.12, lineHeight: width * 0.135 }}>
            {headline}
          </AppText>
          <AppText variant="title" align="center" color={palette.ink} style={{ fontSize: width * 0.07, lineHeight: width * 0.085 }}>
            nicotine-free
          </AppText>
          <View style={styles.saved}>
            <AppText variant="title" color={palette.ink} numeric style={{ fontSize: width * 0.065, lineHeight: width * 0.08 }}>
              {saved} saved
            </AppText>
          </View>
        </View>
        <AppText variant="label" color={palette.ink} align="center" style={styles.brand}>
          quitting with {buddyName} · niksy
        </AppText>
      </View>
    );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, overflow: 'hidden' },
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 20 },
  saved: {
    marginTop: 14,
    backgroundColor: palette.sunny,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 10,
    boxShadow: '4px 8px 16px rgba(28,35,64,0.22), inset 3px 3px 6px rgba(255,255,255,0.6)',
  },
  brand: { position: 'absolute', bottom: 18, left: 0, right: 0, opacity: 0.7 },
});
