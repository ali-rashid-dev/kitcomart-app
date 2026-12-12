import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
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
        router.replace('/(tabs)/account');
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
        router.replace('/(tabs)/account');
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
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingView}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <ThemedText style={[styles.brand, { color: theme.primary }]}>Kitcomart</ThemedText>
              <ThemedText type="subtitle" style={styles.title}>
                Welcome back
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                Sign in to continue to Kitcomart.
              </ThemedText>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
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
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: errors.email ? '#D92D20' : theme.backgroundSelected,
                          color: theme.text,
                        },
                      ]}
                      textContentType="emailAddress"
                      value={value}
                    />
                  )}
                />
                {errors.email?.message && (
                  <ThemedText style={styles.errorText}>{errors.email.message}</ThemedText>
                )}
              </View>

              <View style={styles.field}>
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
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: errors.password ? '#D92D20' : theme.backgroundSelected,
                          color: theme.text,
                        },
                      ]}
                      textContentType="password"
                      value={value}
                    />
                  )}
                />
                {errors.password?.message && (
                  <ThemedText style={styles.errorText}>{errors.password.message}</ThemedText>
                )}
                <Link href="./forgot-password" asChild>
                  <Pressable accessibilityRole="link" style={styles.forgotPasswordLink}>
                    <ThemedText type="linkPrimary">Forgot password?</ThemedText>
                  </Pressable>
                </Link>
              </View>

              {apiError && (
                <ThemedText accessibilityRole="alert" style={styles.errorText}>
                  {apiError}
                </ThemedText>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isSubmitting }}
                disabled={isSubmitting}
                onPress={() => void handleSubmit(onSubmit)()}
                style={({ pressed }) => [
                  styles.submitButton,
                  { backgroundColor: theme.primary },
                  (pressed || isSubmitting) && styles.pressed,
                ]}>
                <ThemedText style={[styles.submitButtonText, { color: theme.primaryForeground }]}>
                  {isSubmitting ? 'Signing in...' : 'Login'}
                </ThemedText>
              </Pressable>

              <View style={styles.separator}>
                <View style={[styles.separatorLine, { backgroundColor: theme.backgroundSelected }]} />
                <ThemedText type="small" themeColor="textSecondary">
                  or
                </ThemedText>
                <View style={[styles.separatorLine, { backgroundColor: theme.backgroundSelected }]} />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: isGoogleSubmitting }}
                disabled={isGoogleSubmitting}
                onPress={() => void onGoogleLogin()}
                style={({ pressed }) => [
                  styles.googleButton,
                  { borderColor: theme.backgroundSelected },
                  (pressed || isGoogleSubmitting) && styles.pressed,
                ]}>
                <ThemedText style={styles.googleButtonText}>
                  {isGoogleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
                </ThemedText>
              </Pressable>
            </View>

            <View style={styles.footer}>
              <ThemedText themeColor="textSecondary">New to Kitcomart?</ThemedText>
              <Link href="./signup" asChild>
                <Pressable accessibilityRole="link">
                  <ThemedText type="linkPrimary" style={styles.footerLink}>
                    Create an account
                  </ThemedText>
                </Pressable>
              </Link>
            </View>
            <Link href="/" asChild>
              <Pressable accessibilityRole="link" style={styles.homeLink}>
                <ThemedText type="linkPrimary">Back to Home</ThemedText>
              </Pressable>
            </Link>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  header: {
    gap: Spacing.two,
    marginBottom: Spacing.five,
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
  subtitle: {
    fontSize: 16,
  },
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  errorText: {
    color: '#D92D20',
    fontSize: 14,
  },
  submitButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginTop: Spacing.one,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  separatorLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  googleButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.four,
  },
  footerLink: {
    fontWeight: '700',
  },
  forgotPasswordLink: {
    alignSelf: 'flex-end',
  },
  homeLink: {
    alignSelf: 'center',
    marginTop: Spacing.three,
  },
});
