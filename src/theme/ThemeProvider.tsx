import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppStore } from '../stores';
import { setHapticsEnabled } from './haptics';
import { setActiveThemeVariant } from './themeColors';

const THEME_KEY = 'theme_mode';

export type ThemeMode = 'light' | 'dark' | 'groupify' | 'system';

interface ThemeContextValue {
  theme: ThemeMode;
  variant: 'light' | 'dark' | 'groupify';
  isDark: boolean;
  setTheme: (theme: ThemeMode) => void;
  fontSize: 'small' | 'medium' | 'large';
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  reduceMotion: boolean;
  setReduceMotion: (value: boolean) => void;
  hapticsEnabled: boolean;
  setHapticsEnabledPref: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const {
    isDarkMode,
    setDarkMode,
    fontSize,
    setFontSize,
    reduceMotion,
    setReduceMotion,
    hapticsEnabled,
    setHapticsEnabled: setHapticsEnabledStore,
  } = useAppStore();
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [systemScheme, setSystemScheme] = useState(Appearance.getColorScheme());

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system' || saved === 'groupify') {
          setThemeState(saved);
        }
      })
      .catch((error) => {
        console.error('Failed to load theme:', error);
      });
  }, []);

  useEffect(() => {
    const sub = Appearance.addChangeListener((pref) => {
      setSystemScheme(pref.colorScheme);
    });
    return () => sub.remove();
  }, []);

  const resolvedSystemScheme = systemScheme ?? 'light';
  const isDark = theme === 'system' ? resolvedSystemScheme === 'dark' : theme !== 'light';
  const variant: 'light' | 'dark' | 'groupify' =
    theme === 'system' ? (isDark ? 'dark' : 'light') : theme;
  setActiveThemeVariant(variant);

  useEffect(() => {
    Appearance.setColorScheme(theme === 'system' ? 'unspecified' : isDark ? 'dark' : 'light');
  }, [theme, isDark]);

  useEffect(() => {
    if (isDark !== isDarkMode) {
      setDarkMode(isDark);
    }
  }, [isDark]);

  useEffect(() => {
    setHapticsEnabled(hapticsEnabled);
  }, [hapticsEnabled]);

  const setTheme = async (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    try {
      await AsyncStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const value = useMemo(
    () => ({
      theme,
      variant,
      isDark,
      setTheme,
      fontSize,
      setFontSize,
      reduceMotion,
      setReduceMotion,
      hapticsEnabled,
      setHapticsEnabledPref: setHapticsEnabledStore,
    }),
    [theme, variant, isDark, fontSize, reduceMotion, hapticsEnabled]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeProvider;
