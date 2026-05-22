import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

const DARK_COLORS = {
  bg: '#0e0e10',
  surface: '#161618',
  card: '#1e1e24',
  border: '#2a2a32',
  borderFaint: '#1e1e24',
  accent: '#c8b89a',
  accentDim: '#8a7a62',
  text: '#f0ede8',
  textMuted: '#5a5a65',
  textFaint: '#3a3a42',
};

const LIGHT_COLORS = {
  bg: '#f6f4ef',
  surface: '#ede9e0',
  card: '#e8e4db',
  border: '#ddd9d0',
  borderFaint: '#e8e4db',
  accent: '#7a6a52',
  accentDim: '#a09888',
  text: '#1a1814',
  textMuted: '#a09888',
  textFaint: '#c0bcb4',
};

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  colors: typeof DARK_COLORS;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  colors: DARK_COLORS,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    AsyncStorage.getItem('theme').then((saved) => {
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    });
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    AsyncStorage.setItem('theme', next);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors: theme === 'dark' ? DARK_COLORS : LIGHT_COLORS,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
