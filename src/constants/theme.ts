/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#322D27',
    background: '#F7F3EC',
    backgroundElement: '#FFFCF7',
    backgroundSelected: '#EAE1D4',
    textSecondary: '#817669',
    primary: '#C96F4B',
    primaryForeground: '#FFFDFC',
    secondary: '#59634A',
    secondaryForeground: '#FFFFFF',
    accent: '#F0E5D8',
    success: '#87966D',
    successText: '#66744F',
    destructive: '#C9483A',
  },
  dark: {
    text: '#F7F2EA',
    background: '#1D1915',
    backgroundElement: '#28221D',
    backgroundSelected: '#40372E',
    textSecondary: '#B9AA98',
    primary: '#E17C4E',
    primaryForeground: '#211811',
    secondary: '#355747',
    secondaryForeground: '#F7F2EA',
    accent: '#3A2B20',
    success: '#8BA27F',
    successText: '#B5C69A',
    destructive: '#E26B57',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = {
  sans: 'Manrope',
  sansMedium: 'ManropeMedium',
  sansSemiBold: 'ManropeSemiBold',
  sansBold: 'ManropeBold',
  display: 'Fraunces',
  displaySemiBold: 'FrauncesSemiBold',
  mono: Platform.select({ ios: 'ui-monospace', default: 'monospace' }) ?? 'monospace',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
