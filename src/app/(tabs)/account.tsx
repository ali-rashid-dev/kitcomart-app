import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { logoutUser } from '@/features/auth/logout';
import { useAuth } from '@/features/auth/use-auth';
import { useTheme } from '@/hooks/use-theme';

export default function AccountScreen() {
  const theme = useTheme();
  const { user, loading, status, error } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleSignOut() {
    setErrorMessage(undefined);
    setIsSigningOut(true);
    try {
      await logoutUser();
      router.replace('/(auth)/login');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to sign out. Please try again.',
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <ThemedText style={[styles.brand, { color: theme.primary }]}>Kitcomart</ThemedText>
          <ThemedText type="subtitle" style={styles.title}>
            Your account
          </ThemedText>

          {loading ? (
            <ThemedText themeColor="textSecondary">
              {status === 'unknown'
                ? error?.message ?? 'Unable to verify your session. Check your connection and try again.'
                : 'Loading account...'}
            </ThemedText>
          ) : user ? (
            <>
              <View style={styles.userCard}>
                <ThemedView type="backgroundElement" style={styles.userCardContent}>
                  <ThemedText type="smallBold">Welcome, {user.name}</ThemedText>
                  <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
                </ThemedView>
              </View>
              {errorMessage && (
                <ThemedText accessibilityRole="alert" style={styles.errorText}>
                  {errorMessage}
                </ThemedText>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isSigningOut }}
                disabled={isSigningOut}
                onPress={() => void handleSignOut()}
                style={({ pressed }) => [
                  styles.signOutButton,
                  { backgroundColor: theme.primary },
                  (pressed || isSigningOut) && styles.pressed,
                ]}>
                <ThemedText style={[styles.signOutButtonText, { color: theme.primaryForeground }]}>
                  {isSigningOut ? 'Signing out...' : 'Sign out'}
                </ThemedText>
              </Pressable>
            </>
          ) : (
            <ThemedText themeColor="textSecondary">Please sign in to view your account.</ThemedText>
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  brand: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  userCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  userCardContent: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  errorText: {
    color: '#D92D20',
    fontSize: 14,
  },
  signOutButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});
