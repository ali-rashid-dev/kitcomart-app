import { DarkTheme, DefaultTheme } from 'expo-router';

import { Colors } from '@/constants/theme';

function navigationTheme(mode: 'light' | 'dark', base: typeof DefaultTheme) {
  const tokens = Colors[mode];
  return {
    ...base,
    colors: {
      ...base.colors,
      background: tokens.background,
      border: tokens.border,
      card: tokens.surface,
      notification: tokens.alert,
      primary: tokens.primary,
      text: tokens.textPrimary,
    },
  };
}

export const NAV_THEME = {
  light: navigationTheme('light', DefaultTheme),
  dark: navigationTheme('dark', DarkTheme),
};
