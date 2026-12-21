# Niksy

Quit vaping, pouches and cigarettes with Nimbi, a little cloud buddy who gets fluffier as you stay nicotine-free.

Expo + TypeScript app for quitting vaping, pouches and cigarettes. The full product spec is in [SPEC.md](SPEC.md).

## Status

- **Milestone 1 (done):** project setup and the design system from SPEC Part 1b. The demo screen at `src/app/index.tsx` shows every piece.

## Run it

```bash
npm install
```

```bash
npx expo start --web
```

A self-contained web preview that runs from any folder (purchases unlock without payment):

```bash
node scripts/build-web-preview.js
```

Widgets, MMKV and other native modules need a development build (`npx eas-cli@latest build --profile development`), not Expo Go.

## Layout

- `src/theme/` — colours, type, motion, glass and clay tokens, light/dark theme, blur support check, haptics.
- `src/components/` — `SkyBackground` (Skia), `Backdrop` (sky + blur target), `GlassPanel`, `Clay` (button, chip, plan pill, coin, surface), `AppText`.
- `src/app/` — Expo Router screens.
- `index.ts` — entry; on web it loads Skia's WebAssembly before the router starts.
