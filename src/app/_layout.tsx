import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useAuth } from '@/features/auth/use-auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const isProtectedRoute = segments.some((segment) =>
    ['account', 'checkout', 'profile'].includes(segment),
  );

  useEffect(() => {
    if (!loading && !isAuthenticated && isProtectedRoute) {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, isProtectedRoute, loading, router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
      </Stack>
      <AnimatedSplashOverlay />
    </ThemeProvider>
  );
}
