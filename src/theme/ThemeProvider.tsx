import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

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
  const [override, setOverride] = useState<ColorMode | null>(null);
  const mode: ColorMode = override ?? (system === 'dark' ? 'dark' : 'light');

  const value = useMemo(
    () => ({ theme: themes[mode], override, setOverride }),
    [mode, override],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
