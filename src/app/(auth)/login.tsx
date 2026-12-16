import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthScreenHeader } from '@/components/auth-screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { googleLogin } from '@/features/auth/google-login';
import { useTheme } from '@/hooks/use-theme';
import { loginSchema, loginUser, type LoginFormValues } from '@/features/auth/login';
import { authClient } from '@/lib/auth-client';

export default function LoginScreen() {
  const theme = useTheme();
  const screenVisit = useRef(0);
  const [apiError, setApiError] = useState<string>();
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useFocusEffect(
    useCallback(() => {
      const activeVisit = ++screenVisit.current;
      return () => {
        if (screenVisit.current === activeVisit) {
          screenVisit.current += 1;
        }
      };
    }, []),
  );

  async function onSubmit({ email, password }: LoginFormValues) {
    const activeVisit = screenVisit.current;
    setApiError(undefined);
    try {
      await loginUser(email, password);
      if (screenVisit.current === activeVisit) {
        router.replace('/(tabs)');
      }
    } catch (error) {
      if (screenVisit.current === activeVisit) {
        setApiError(
          error instanceof Error ? error.message : 'Unable to sign in. Please try again.',
        );
      }
    }
  }

  async function onGoogleLogin() {
    const activeVisit = screenVisit.current;
    setApiError(undefined);
    setIsGoogleSubmitting(true);
    try {
      const signedIn = await googleLogin();
      if (!signedIn) {
        return;
      }

      const { data: session, error } = await authClient.getSession();
      if (error) {
        throw new Error(error.message);
      }
      if (session?.user && screenVisit.current === activeVisit) {
        router.replace('/(tabs)');
      } else if (screenVisit.current === activeVisit) {
        setApiError('Google sign-in did not complete. Please try again.');
      }
    } catch (error) {
      if (screenVisit.current === activeVisit) {
        setApiError(
          error instanceof Error ? error.message : 'Google sign-in failed. Please try again.',
        );
      }
    } finally {
      setIsGoogleSubmitting(false);
    }
  }

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 520, alignSelf: 'center', padding: 24 }}
            keyboardShouldPersistTaps="handled">
            <AuthScreenHeader
              title="Welcome back"
              subtitle="Sign in to pick up your basket where you left it."
            />

            <View className="gap-4">
              <View className="gap-2">
                <ThemedText type="smallBold">Email</ThemedText>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <TextInput
                      accessibilityLabel="Email"
                      autoCapitalize="none"
                      autoComplete="email"
                      keyboardType="email-address"
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        onChange(text);
                        setApiError(undefined);
                      }}
                      placeholder="you@example.com"
                      placeholderTextColor={theme.textSecondary}
                      returnKeyType="next"
                      className="min-h-[52px] rounded-2xl border px-4 text-base"
                      style={{ backgroundColor: theme.surface, borderColor: errors.email ? theme.alert : theme.border, color: theme.textPrimary }}
                      textContentType="emailAddress"
                      value={value}
                    />
                  )}
                />
                {errors.email?.message && (
                  <ThemedText className="text-sm" style={{ color: theme.alertText }}>{errors.email.message}</ThemedText>
                )}
              </View>

              <View className="gap-2">
                <ThemedText type="smallBold">Password</ThemedText>
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <TextInput
                      accessibilityLabel="Password"
                      autoCapitalize="none"
                      autoComplete="current-password"
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        onChange(text);
                        setApiError(undefined);
                      }}
                      placeholder="Your password"
                      placeholderTextColor={theme.textSecondary}
                      returnKeyType="done"
                      secureTextEntry
                      className="min-h-[52px] rounded-2xl border px-4 text-base"
                      style={{ backgroundColor: theme.surface, borderColor: errors.password ? theme.alert : theme.border, color: theme.textPrimary }}
                      textContentType="password"
                      value={value}
                    />
                  )}
                />
                {errors.password?.message && (
                  <ThemedText className="text-sm" style={{ color: theme.alertText }}>{errors.password.message}</ThemedText>
                )}
                <Link href="./forgot-password" asChild>
                  <Pressable accessibilityRole="link" className="self-end">
                    <ThemedText type="linkPrimary">Forgot password?</ThemedText>
                  </Pressable>
                </Link>
              </View>

              {apiError && (
                <ThemedText accessibilityRole="alert" className="text-sm" style={{ color: theme.alertText }}>
                  {apiError}
                </ThemedText>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isSubmitting }}
                disabled={isSubmitting}
                onPress={() => void handleSubmit(onSubmit)()}
                className="mt-1 min-h-[52px] items-center justify-center rounded-xl"
                style={({ pressed }) => ({ backgroundColor: theme.primary, opacity: pressed || isSubmitting ? 0.72 : 1 })}>
                <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>
                  {isSubmitting ? 'Signing in...' : 'Login'}
                </ThemedText>
              </Pressable>

              <View className="flex-row items-center gap-2">
                <View className="h-px flex-1" style={{ backgroundColor: theme.backgroundSelected }} />
                <ThemedText type="small" themeColor="textSecondary">
                  or
                </ThemedText>
                <View className="h-px flex-1" style={{ backgroundColor: theme.backgroundSelected }} />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isGoogleSubmitting }}
                disabled={isGoogleSubmitting}
                onPress={() => void onGoogleLogin()}
                className="min-h-[52px] items-center justify-center rounded-xl border bg-transparent"
                style={({ pressed }) => ({ borderColor: theme.backgroundSelected, opacity: pressed || isGoogleSubmitting ? 0.72 : 1 })}>
                <ThemedText className="text-base font-bold">
                  {isGoogleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
                </ThemedText>
              </Pressable>
            </View>

            <View className="mt-6 flex-row items-center justify-center gap-1">
              <ThemedText themeColor="textSecondary">New to Kitcomart?</ThemedText>
              <Link href="./signup" asChild>
                <Pressable accessibilityRole="link">
                  <ThemedText type="linkPrimary" className="font-bold">
                    Create an account
                  </ThemedText>
                </Pressable>
              </Link>
            </View>
            <Link href="/" asChild>
              <Pressable accessibilityRole="link" className="mt-4 self-center">
                <ThemedText type="linkPrimary">Back to Home</ThemedText>
              </Pressable>
            </Link>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}
