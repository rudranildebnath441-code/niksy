import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Light tap for presses. No-op on web. */
export function tapLight() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Selection tick for chips and toggles. */
export function tapSelect() {
  if (Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}
