/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#2B2420',
    background: '#FAF6F0',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#F0E9DE',
    textSecondary: '#7A6F63',
    primary: '#D96C3F',
    primaryForeground: '#211811',
    secondary: '#2D4A3E',
    secondaryForeground: '#FFFFFF',
    accent: '#F5E9DE',
    success: '#7A8B5C',
    successText: '#52633D',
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
