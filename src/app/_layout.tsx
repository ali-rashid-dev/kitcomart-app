import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { useFonts, Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import {
  useFonts as useManropeFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/use-auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [frauncesLoaded, frauncesError] = useFonts({
    Fraunces: Fraunces_700Bold,
    FrauncesSemiBold: Fraunces_600SemiBold,
  });
  const [manropeLoaded, manropeError] = useManropeFonts({
    Manrope: Manrope_400Regular,
    ManropeMedium: Manrope_500Medium,
    ManropeSemiBold: Manrope_600SemiBold,
    ManropeBold: Manrope_700Bold,
  });
  const { status } = useAuth();
  const rootNavigationState = useRootNavigationState();
  const segments = useSegments();
  const router = useRouter();
  const isProtectedRoute = segments.some((segment) =>
    ['account', 'checkout', 'profile'].includes(segment),
  );

  useEffect(() => {
    if (rootNavigationState?.key && status === 'unauthenticated' && isProtectedRoute) {
      router.replace('/(auth)/login');
    }
  }, [isProtectedRoute, rootNavigationState?.key, router, status]);

  if ((!frauncesLoaded && !frauncesError) || (!manropeLoaded && !manropeError)) {
    return null;
  }

  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const baseTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.backgroundElement,
      text: colors.text,
      border: colors.backgroundSelected,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
      </Stack>
      <AnimatedSplashOverlay />
    </ThemeProvider>
  );
}
