/**
 * Design tokens from SPEC.md, Part 1b. Change values here, not in components.
 */

export const palette = {
  mint: '#7FE0C2', // main, fresh air
  sky: '#8EC9FF', // calm, breathing
  peach: '#FFB59A', // rewards, warmth
  lavender: '#C7B8FF', // slips and night-mode accents (never red)
  sunny: '#FFD66B', // coins and level-ups
  ink: '#1C2340', // text on light
  cloud: '#F5F7FF', // text on dark
} as const;

export type ColorMode = 'light' | 'dark';

export type Theme = {
  mode: ColorMode;
  text: string;
  textMuted: string;
  glass: {
    fill: string; // 12–18% white in light mode, 8–12% in dark
    readableFill: string; // extra tint behind text so contrast stays >= 4.5:1
    border: string; // ~20% white
    topHighlight: string; // brighter 1px top edge
    shadow: string;
  };
  clay: {
    outerShadow: string;
    innerLight: string;
    innerShade: string;
  };
};

const shared = {
  clay: {
    // Down and to the right, 8–16 px, ~25% dark, blurred wide.
    outerShadow: '10px 12px 24px rgba(28, 35, 64, 0.25)',
    // Soft white highlight inside the top-left.
    innerLight: 'inset 5px 6px 10px rgba(255, 255, 255, 0.65)',
    // Soft inner shadow in the bottom-right.
    innerShade: 'inset -6px -8px 14px rgba(28, 35, 64, 0.18)',
  },
};

export const themes: Record<ColorMode, Theme> = {
  light: {
    mode: 'light',
    text: palette.ink,
    textMuted: 'rgba(28, 35, 64, 0.72)',
    glass: {
      fill: 'rgba(255, 255, 255, 0.16)',
      readableFill: 'rgba(255, 255, 255, 0.42)',
      border: 'rgba(255, 255, 255, 0.22)',
      topHighlight: 'rgba(255, 255, 255, 0.75)',
      shadow: '0px 18px 48px rgba(28, 35, 64, 0.10)',
    },
    ...shared,
  },
  dark: {
    mode: 'dark',
    text: palette.cloud,
    textMuted: 'rgba(245, 247, 255, 0.75)',
    glass: {
      fill: 'rgba(255, 255, 255, 0.10)',
      readableFill: 'rgba(16, 20, 40, 0.42)',
      border: 'rgba(255, 255, 255, 0.20)',
      topHighlight: 'rgba(255, 255, 255, 0.45)',
      shadow: '0px 18px 48px rgba(0, 0, 0, 0.10)',
    },
    ...shared,
  },
};

export const radius = {
  glass: 26, // 24–28
  clay: 32, // 28–40
  clayPill: 40,
} as const;

export const blur = {
  /** 20–30 px from the spec. expo-blur intensity is 1–100; 60 ≈ 25 px. */
  intensity: 60,
  /** Spec: real blur on at most two or three layers at once. */
  maxLayers: 3,
} as const;

/** Springy motion, 200–350 ms. */
export const motion = {
  pressScale: 0.94,
  spring: { damping: 14, stiffness: 260, mass: 0.8 },
  springGentle: { damping: 18, stiffness: 160, mass: 1 },
  durationFast: 200,
  durationBase: 280,
  durationSlow: 350,
} as const;

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
} as const;

export const typeScale = {
  hero: { fontFamily: fonts.black, fontSize: 56, lineHeight: 62 },
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 23 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 17, letterSpacing: 0.4 },
} as const;

export type TypeVariant = keyof typeof typeScale;
