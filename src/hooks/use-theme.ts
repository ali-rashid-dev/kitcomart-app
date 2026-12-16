/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useThemeSettings } from '@/theme/theme-provider';

export function useTheme() {
  return useThemeSettings().theme;
}
