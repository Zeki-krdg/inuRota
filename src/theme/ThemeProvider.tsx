import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { ThemeName, ThemePalette, THEMES } from '@/constants/theme';

// Tema tercihi telefona aittir -> AsyncStorage (Hafta 8, "tema, dil" ornegi)
const THEME_KEY = 'nereyegit_theme';

interface ThemeContextValue {
  themeName: ThemeName;
  isInonuTheme: boolean;
  colors: ThemePalette;
  ready: boolean;
  setTheme: (name: ThemeName) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>('yellow');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved === 'yellow' || saved === 'inonu') {
          setThemeName(saved);
        }
      } catch {
        // okunamazsa varsayilan sari-beyaz ile devam
      } finally {
        setReady(true);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (name: ThemeName) => {
    setThemeName(name);
    try {
      await AsyncStorage.setItem(THEME_KEY, name);
    } catch {
      // kaydedilemese de bu oturumda tema degisir
    }
  };

  const toggleTheme = async () => {
    await setTheme(themeName === 'yellow' ? 'inonu' : 'yellow');
  };

  const value: ThemeContextValue = {
    themeName,
    isInonuTheme: themeName === 'inonu',
    colors: THEMES[themeName],
    ready,
    setTheme,
    toggleTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error('useTheme, ThemeProvider icinde kullanilmali');
  }
  return ctx;
}
