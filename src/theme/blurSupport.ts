import { Platform } from 'react-native';

/**
 * Real blur only on Android 12 (API 31) and newer, iOS and web.
 * Older Android phones get a tinted see-through fill instead (SPEC Part 1b).
 */
export function deviceSupportsBlur(): boolean {
  if (Platform.OS === 'android') {
    return typeof Platform.Version === 'number' && Platform.Version >= 31;
  }
  return true;
}
