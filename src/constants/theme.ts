import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export type ThemeTokens = {
  background: string;
  surface: string;
  surfaceRaised: string;
  muted: string;
  accent: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  primary: string;
  secondary: string;
  success: string;
  alert: string;
  primaryText: string;
  alertText: string;
};

export const ThemeTokensByMode: Record<ResolvedTheme, ThemeTokens> = {
  light: {
    background: '#FAF6F0',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    muted: '#FDFCF9',
    accent: '#FBF0EC',
    border: '#F0E9DE',
    textPrimary: '#2B2420',
    textSecondary: '#7A6F63',
    primary: '#D96C3F',
    secondary: '#2D4A3E',
    success: '#7A8B5C',
    alert: '#C9483A',
    primaryText: '#A64427',
    alertText: '#B2352A',
  },
  dark: {
    background: '#1A1512',
    surface: '#241E1A',
    surfaceRaised: '#2E2722',
    muted: '#1F1916',
    accent: '#3F2C21',
    border: '#3A312B',
    textPrimary: '#F3EBE1',
    textSecondary: '#A89C8E',
    primary: '#E8804F',
    secondary: '#5E8A77',
    success: '#9CB174',
    alert: '#E0614F',
    primaryText: '#E8804F',
    alertText: '#E0614F',
  },
};

export type AppTheme = ThemeTokens & {
  heroBackground: string;
  onBrand: string;
  successForeground: string;
  alertForeground: string;
  backgroundElement: string;
  backgroundSelected: string;
  text: string;
  primaryForeground: string;
  secondaryForeground: string;
  successText: string;
  destructive: string;
};

function withAliases(tokens: ThemeTokens, mode: ResolvedTheme): AppTheme {
  return {
    ...tokens,
    heroBackground: tokens.secondary,
    onBrand: '#FFFFFF',
    successForeground: mode === 'dark' ? '#17120F' : '#172015',
    alertForeground: mode === 'dark' ? '#17120F' : '#FFFFFF',
    backgroundElement: tokens.surface,
    backgroundSelected: tokens.border,
    text: tokens.textPrimary,
    primaryForeground: '#211811',
    secondaryForeground: mode === 'dark' ? '#17120F' : '#FFFFFF',
    successText: mode === 'dark' ? tokens.textPrimary : tokens.secondary,
    destructive: tokens.alert,
  };
}

export const Colors = {
  light: withAliases(ThemeTokensByMode.light, 'light'),
  dark: withAliases(ThemeTokensByMode.dark, 'dark'),
} as const;

export type ThemeColor = keyof AppTheme;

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

export const Radii = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  '2xl': 12,
  '3xl': 12,
  '4xl': 16,
  full: 9999,
} as const;

export const ShadowMetrics = {
  card: { opacity: 0.22, radius: 21, offset: { width: 0, height: 18 }, elevation: 4 },
  soft: { opacity: 0.18, radius: 10, offset: { width: 0, height: 10 }, elevation: 2 },
  button: { opacity: 0.32, radius: 12, offset: { width: 0, height: 10 }, elevation: 3 },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
