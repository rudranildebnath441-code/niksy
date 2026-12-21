// App entry. On web, Skia's WebAssembly (CanvasKit) must load before any
// module that imports Skia is evaluated, so the router is required afterwards.
import { Platform } from 'react-native';

if (Platform.OS === 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { LoadSkiaWeb } = require('@shopify/react-native-skia/lib/module/web');
  LoadSkiaWeb({ locateFile: (file: string) => `/${file}` }).then(() => {
    require('expo-router/entry');
  });
} else {
  require('expo-router/entry');
}
