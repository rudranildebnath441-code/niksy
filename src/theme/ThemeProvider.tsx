import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useApp } from '../store/useApp';
import { themes, type ColorMode, type Theme } from './tokens';

type ThemeContextValue = {
  theme: Theme;
  /** null follows the phone's light/dark setting. */
  override: ColorMode | null;
  setOverride: (mode: ColorMode | null) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const setting = useApp((s) => s.settings.theme);
  const updateSettings = useApp((s) => s.updateSettings);
  const override: ColorMode | null = setting === 'system' ? null : setting;
  const mode: ColorMode = override ?? (system === 'dark' ? 'dark' : 'light');

  const value = useMemo(
    () => ({
      theme: themes[mode],
      override,
      setOverride: (m: ColorMode | null) => updateSettings({ theme: m ?? 'system' }),
    }),
    [mode, override, updateSettings],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Forces dark mode for a subtree (the craving space is always dark glass). */
export function ForceDark({ children }: { children: ReactNode }) {
  const parent = useContext(ThemeContext);
  const value = useMemo(
    () => ({ theme: themes.dark, override: 'dark' as const, setOverride: parent?.setOverride ?? (() => {}) }),
    [parent?.setOverride],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
