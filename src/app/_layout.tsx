import '../global.css';

import { Stack, ThemeProvider, usePathname, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { useFonts } from 'expo-font';
import { useEffect, useRef, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { QueryProvider } from '@/components/query-provider';
import { NAV_THEME } from '@/lib/theme';
import { useAuth } from '@/features/auth/use-auth';
import { queryClient, queryKeys } from '@/services/query-client';
import { PortalHost } from '@rn-primitives/portal';
import { ThemeSettingsProvider, useThemeSettings } from '@/theme/theme-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemeSettingsProvider>
      <RootLayoutContent />
    </ThemeSettingsProvider>
  );
}

function RootLayoutContent() {
  const { theme, resolvedTheme, ready: themeReady } = useThemeSettings();
  const [fontsLoaded, fontsError] = useFonts({
    Fraunces: Fraunces_700Bold,
    FrauncesSemiBold: Fraunces_600SemiBold,
    Manrope: Manrope_400Regular,
    ManropeMedium: Manrope_500Medium,
    ManropeSemiBold: Manrope_600SemiBold,
    ManropeBold: Manrope_700Bold,
  });
  const { status, user } = useAuth();
  const rootNavigationState = useRootNavigationState();
  const segments = useSegments();
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = status === 'authenticated';
  const isPublicCatalogRoute = pathname === '/' || pathname === '/explore';
  const didResolveInitialAuth = useRef(false);
  const previousAccountId = useRef<string | null>(null);
  const [initialAuthResolved, setInitialAuthResolved] = useState(false);
  const isProtectedRoute = segments.some((segment) =>
    ['account', 'cart', 'checkout', 'orders', 'profile', 'notifications', 'order', 'settings'].includes(segment),
  );

  useEffect(() => {
    const nextAccountId = status === 'authenticated' ? user?.id ?? null : null;
    if (previousAccountId.current && previousAccountId.current !== nextAccountId) {
      void queryClient.removeQueries({
        queryKey: queryKeys.cart(previousAccountId.current),
        exact: true,
      });
      void queryClient.removeQueries({
        queryKey: queryKeys.profile(previousAccountId.current),
        exact: true,
      });
      void queryClient.removeQueries({
        queryKey: queryKeys.orders(previousAccountId.current),
        exact: true,
      });
      void queryClient.removeQueries({
        queryKey: queryKeys.notifications(previousAccountId.current),
        exact: true,
      });
      void queryClient.removeQueries({
        queryKey: ['customer', 'order', previousAccountId.current],
        exact: false,
      });
    }
    previousAccountId.current = nextAccountId;
  }, [status, user?.id]);

  useEffect(() => {
    if (!rootNavigationState?.key || status === 'loading' || !segments[0]) return;

    if (!didResolveInitialAuth.current) {
      didResolveInitialAuth.current = true;
      if (segments[0] === '(tabs)' && !isAuthenticated && !isPublicCatalogRoute) {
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
    isPublicCatalogRoute,
    isProtectedRoute,
    rootNavigationState?.key,
    router,
    segments,
    status,
  ]);

  const isStartupGroup = segments[0] === '(tabs)' || segments[0] === '(auth)';
  const initialRouteResolved =
    !isStartupGroup ||
    (isAuthenticated
      ? segments[0] !== '(auth)'
      : segments[0] === '(auth)' || isPublicCatalogRoute);
  const splashReady =
    themeReady &&
    Boolean(fontsLoaded || fontsError) &&
    status !== 'loading' &&
    Boolean(rootNavigationState?.key) &&
    (initialAuthResolved || initialRouteResolved);

  if ((!fontsLoaded && !fontsError) || !themeReady) {
    return null;
  }

  return (
    <QueryProvider>
      <ThemeProvider value={NAV_THEME[resolvedTheme]}>
        <View
          className={`${resolvedTheme === 'dark' ? 'dark ' : ''}flex-1`}
          style={{ backgroundColor: theme.background }}>
          <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" />
          </Stack>
          <AnimatedSplashOverlay isReady={splashReady} />
          <PortalHost />
        </View>
      </ThemeProvider>
    </QueryProvider>
  );
}
