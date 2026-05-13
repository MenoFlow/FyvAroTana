import React, { createContext, useContext, useMemo } from 'react';

type ThemeMode = 'light';

interface ThemeColors {
  bg: string;
  cardBg: string;
  border: string;
  textDim: string;
  textBright: string;
  headerBg: string;
  headerText: string;
  tableHeaderBg: string;
  tableRowEven: string;
  tableRowOdd: string;
  accent: string;
  accentText: string;
  accentBg: string;
}

// Rose theme — light mode only
const lightColors: ThemeColors = {
  bg: '#fff5f7',
  cardBg: '#ffffff',
  border: '#fbb6ce',
  textDim: '#a3506e',
  textBright: '#4a1530',
  headerBg: '#fce4ec',
  headerText: '#4a1530',
  tableHeaderBg: '#fce4ec',
  tableRowEven: '#ffffff',
  tableRowOdd: '#fff0f3',
  accent: '#e91e8c',
  accentText: '#ffffff',
  accentBg: '#f472b6',
};

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'light',
  colors: lightColors,
  isDark: false,
});

export function ThemeProviderCustom({ children }: { children: React.ReactNode }) {
  const value = useMemo(() => ({
    mode: 'light' as ThemeMode,
    colors: lightColors,
    isDark: false,
  }), []);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export { lightColors };
export type { ThemeColors };
