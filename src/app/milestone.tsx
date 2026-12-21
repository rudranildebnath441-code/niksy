import * as Sharing from 'expo-sharing';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Linking, Platform, View, useWindowDimensions } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';

import { AppText } from '../components/AppText';
import { Confetti } from '../components/art/Confetti';
import { ClayButton } from '../components/Clay';
import { ShareCard } from '../components/ShareCard';
import { Screen, Toast, TopBar } from '../components/ui';
import { PLAY_URL } from '../config';
import { REWARDS } from '../domain/game';
import { MILESTONES, computeProgress, formatMoney } from '../domain/progress';
import { useProgress } from '../hooks/useProgress';
import { track } from '../services/analytics';
import { useApp } from '../store/useApp';
import { palette } from '../theme/tokens';

export default function MilestoneScreen() {
  const { id, replay } = useLocalSearchParams<{ id: string; replay?: string }>();
  const p = useProgress(60_000);
  const s = useApp();
  const { width } = useWindowDimensions();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [party, setParty] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const m = MILESTONES.find((x) => x.id === id) ?? MILESTONES[0];

  useEffect(() => {
    if (!replay) s.markCelebrated(m.id);
    setParty(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!p) return null;
  // Money at the moment the milestone was reached (or now, if replayed later).
  const at = Math.min(p.now, p.streakStart + m.ms);
  const saved = formatMoney(computeProgress(p.profile, s.slips, at).moneySaved, p.profile.currency, { cents: false });

  const share = async () => {
    track('share_card', { milestone: m.id });
    try {
      if (Platform.OS === 'web') {
        setToast('Sharing works in the phone app.');
        return;
      }
      const uri = await captureRef(card as never, { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your milestone' });
    } catch {
      setToast('Could not create the image. Try again.');
    }
  };

  const cardW = Math.min(width - 80, 300);
  const askRating = !s.ratingAsked && m.ms >= 3 * 86_400_000;

  return (
    <>
      <Screen clarity={0.95} header={<TopBar close onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />}>
        <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', gap: 6 }}>
          <AppText variant="label" muted>
            MILESTONE UNLOCKED {replay ? '' : `· +${REWARDS.milestone} COINS`}
          </AppText>
          <AppText variant="hero" align="center" style={{ fontSize: 44, lineHeight: 50 }}>
            {m.label}!
          </AppText>
        </Animated.View>
        <View style={{ alignItems: 'center' }}>
          <ShareCard ref={card} headline={m.label} saved={saved} buddyName={s.buddyName} stage={p.stage} width={cardW} />
        </View>
        <ClayButton label="Share to stories" size="lg" glow onPress={share} />
        {askRating ? (
          <ClayButton
            label="Enjoying Niksy? Rate us ⭐"
            color={palette.sunny}
            onPress={() => {
              s.setRatingAsked();
              Linking.openURL(PLAY_URL);
            }}
          />
        ) : null}
      </Screen>
      <Confetti fire={party} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
