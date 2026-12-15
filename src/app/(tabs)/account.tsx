import { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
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
          <View style={styles.heading}>
            <View style={[styles.headingIcon, { backgroundColor: theme.accent }]}>
              <MaterialCommunityIcons name="account-outline" size={24} color={theme.secondary} />
            </View>
            <ThemedText style={[styles.brand, { color: theme.primary }]}>KITCOMART</ThemedText>
            <ThemedText type="subtitle" style={styles.title}>
              Your account
            </ThemedText>
          </View>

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
                  <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                    <ThemedText style={[styles.avatarText, { color: theme.secondary }]}>
                      {user.name?.charAt(0).toUpperCase() || 'K'}
                    </ThemedText>
                  </View>
                  <View style={styles.userCopy}>
                    <ThemedText themeColor="textSecondary" style={styles.welcomeLabel}>WELCOME BACK</ThemedText>
                    <ThemedText type="smallBold" style={styles.userName}>{user.name}</ThemedText>
                    <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
                  </View>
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
    gap: Spacing.four,
    padding: Spacing.four,
  },
  heading: {
    gap: Spacing.two,
  },
  headingIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
  },
  brand: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  userCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  userCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
  },
  avatarText: {
    fontFamily: 'Fraunces',
    fontSize: 24,
  },
  userCopy: {
    flex: 1,
    gap: 2,
  },
  welcomeLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  userName: {
    fontFamily: 'Fraunces',
    fontSize: 18,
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
