// App entry.
// - Web: Skia's WebAssembly (CanvasKit) must load before any module that
//   imports Skia is evaluated, so the router is required afterwards.
// - Android: registers the home-screen widget task handler.
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { LoadSkiaWeb } = require('@shopify/react-native-skia/lib/module/web');
  // A hosted preview sets a <base> tag; the dev server serves from the root.
  const base = document.querySelector('base')?.getAttribute('href') ?? '/';
  LoadSkiaWeb({ locateFile: (file: string) => `${base}${file}` }).then(() => {
    require('expo-router/entry');
  });
} else {
  if (Platform.OS === 'android') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { registerWidgetTaskHandler } = require('react-native-android-widget');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { widgetTaskHandler } = require('./src/widget/widgetTask');
    registerWidgetTaskHandler(widgetTaskHandler);
  }
  require('expo-router/entry');
}
