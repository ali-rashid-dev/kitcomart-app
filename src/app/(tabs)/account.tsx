import { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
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
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <View className="flex-1 justify-center gap-6 p-6">
          <View className="gap-2">
            <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: theme.accent }}>
              <MaterialCommunityIcons name="account-outline" size={24} color={theme.secondary} />
            </View>
            <ThemedText className="text-[11px] font-bold tracking-[1.4px]" style={{ color: theme.primary }}>KITCOMART</ThemedText>
            <ThemedText type="subtitle" className="text-[32px] leading-[38px]">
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
              <View className="overflow-hidden rounded-[20px]">
                <ThemedView type="backgroundElement" className="flex-row items-center gap-4 p-6">
                  <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: theme.accent }}>
                    <ThemedText className="font-display text-2xl" style={{ color: theme.secondary }}>
                      {user.name?.charAt(0).toUpperCase() || 'K'}
                    </ThemedText>
                  </View>
                  <View className="flex-1 gap-0.5">
                    <ThemedText themeColor="textSecondary" className="text-[9px] font-bold tracking-widest">WELCOME BACK</ThemedText>
                    <ThemedText type="smallBold" className="font-display text-lg">{user.name}</ThemedText>
                    <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
                  </View>
                </ThemedView>
              </View>
              {errorMessage && (
                <ThemedText accessibilityRole="alert" className="text-sm text-[#D92D20]">
                  {errorMessage}
                </ThemedText>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isSigningOut }}
                disabled={isSigningOut}
                onPress={() => void handleSignOut()}
                className="min-h-[52px] items-center justify-center rounded-xl"
                style={({ pressed }) => ({ backgroundColor: theme.primary, opacity: pressed || isSigningOut ? 0.72 : 1 })}>
                <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>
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
