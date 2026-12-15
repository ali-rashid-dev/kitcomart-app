import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { useFonts, Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import {
  useFonts as useManropeFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { useEffect, useRef, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/use-auth';
import { cartStore } from '@/services/cart';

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
  const { status, user } = useAuth();
  const rootNavigationState = useRootNavigationState();
  const segments = useSegments();
  const router = useRouter();
  const isAuthenticated = status === 'authenticated';
  const didResolveInitialAuth = useRef(false);
  const [initialAuthResolved, setInitialAuthResolved] = useState(false);
  const isProtectedRoute = segments.some((segment) =>
    ['account', 'cart', 'checkout', 'profile'].includes(segment),
  );

  useEffect(() => {
    if (status === 'authenticated' && user?.id) {
      cartStore.setAccount(user.id);
    } else if (status === 'unauthenticated') {
      cartStore.setAccount(null);
    }
  }, [status, user?.id]);

  useEffect(() => {
    if (!rootNavigationState?.key || status === 'loading' || !segments[0]) return;

    if (!didResolveInitialAuth.current) {
      didResolveInitialAuth.current = true;
      if (segments[0] === '(tabs)' && !isAuthenticated) {
        router.replace('/(auth)/login');
      } else if (segments[0] === '(auth)' && isAuthenticated) {
        router.replace('/(tabs)');
      } else if (isProtectedRoute && !isAuthenticated) {
        router.replace('/(auth)/login');
      }
    } else if (status === 'unauthenticated' && isProtectedRoute) {
      router.replace('/(auth)/login');
    }

    if (!initialAuthResolved) {
      const frame = requestAnimationFrame(() => setInitialAuthResolved(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [
    initialAuthResolved,
    isAuthenticated,
    isProtectedRoute,
    rootNavigationState?.key,
    router,
    segments,
    status,
  ]);

  const isStartupGroup = segments[0] === '(tabs)' || segments[0] === '(auth)';
  const initialRouteResolved =
    !isStartupGroup || (isAuthenticated ? segments[0] !== '(auth)' : segments[0] === '(auth)');
  const splashReady =
    Boolean(frauncesLoaded || frauncesError) &&
    Boolean(manropeLoaded || manropeError) &&
    status !== 'loading' &&
    Boolean(rootNavigationState?.key) &&
    (initialAuthResolved || initialRouteResolved);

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
      <AnimatedSplashOverlay isReady={splashReady} />
    </ThemeProvider>
  );
}
