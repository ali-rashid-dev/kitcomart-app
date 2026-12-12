import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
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
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/features/auth/password-reset';
import { useTheme } from '@/hooks/use-theme';
import { resetPassword } from '@/lib/auth';

export default function ResetPasswordScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { error: linkError, token: tokenParam } = useLocalSearchParams<{
    error?: string | string[];
    token?: string | string[];
  }>();
  const token = typeof tokenParam === 'string' ? tokenParam : undefined;
  const hasInvalidLink = Boolean(linkError) || !token;
  const [apiError, setApiError] = useState<string>();
  const [complete, setComplete] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit({ password }: ResetPasswordFormValues) {
    if (!token) return;

    setApiError(undefined);
    try {
      await resetPassword({ token, newPassword: password });
      setComplete(true);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : 'Unable to reset your password. Please try again.',
      );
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
                {complete
                  ? 'Password updated'
                  : hasInvalidLink
                    ? 'Reset link unavailable'
                    : 'Set a new password'}
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                {complete
                  ? 'Your password has been changed. Sign in with your new password.'
                  : hasInvalidLink
                    ? 'This reset link is invalid or has expired. Request a new one to continue.'
                    : 'Choose a new password for your Kitcomart account.'}
              </ThemedText>
            </View>

            {complete || hasInvalidLink ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/(auth)/login')}
                style={({ pressed }) => [styles.submitButton, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
                <ThemedText style={[styles.submitButtonText, { color: theme.primaryForeground }]}>
                  {complete ? 'Go to login' : 'Back to login'}
                </ThemedText>
              </Pressable>
            ) : (
              <View style={styles.form}>
                <View style={styles.field}>
                  <ThemedText type="smallBold">New password</ThemedText>
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onBlur, onChange, value } }) => (
                      <TextInput
                        accessibilityLabel="New password"
                        autoCapitalize="none"
                        autoComplete="new-password"
                        onBlur={onBlur}
                        onChangeText={(text) => {
                          onChange(text);
                          setApiError(undefined);
                        }}
                        placeholder="At least 8 characters"
                        placeholderTextColor={theme.textSecondary}
                        returnKeyType="next"
                        secureTextEntry
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.backgroundElement,
                            borderColor: errors.password ? '#D92D20' : theme.backgroundSelected,
                            color: theme.text,
                          },
                        ]}
                        textContentType="newPassword"
                        value={value}
                      />
                    )}
                  />
                  {errors.password?.message && (
                    <ThemedText style={styles.errorText}>{errors.password.message}</ThemedText>
                  )}
                </View>

                <View style={styles.field}>
                  <ThemedText type="smallBold">Confirm new password</ThemedText>
                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onBlur, onChange, value } }) => (
                      <TextInput
                        accessibilityLabel="Confirm new password"
                        autoCapitalize="none"
                        autoComplete="new-password"
                        onBlur={onBlur}
                        onChangeText={(text) => {
                          onChange(text);
                          setApiError(undefined);
                        }}
                        placeholder="Enter your new password again"
                        placeholderTextColor={theme.textSecondary}
                        returnKeyType="done"
                        secureTextEntry
                        style={[
                          styles.input,
                          {
                            backgroundColor: theme.backgroundElement,
                            borderColor: errors.confirmPassword
                              ? '#D92D20'
                              : theme.backgroundSelected,
                            color: theme.text,
                          },
                        ]}
                        textContentType="newPassword"
                        value={value}
                      />
                    )}
                  />
                  {errors.confirmPassword?.message && (
                    <ThemedText style={styles.errorText}>
                      {errors.confirmPassword.message}
                    </ThemedText>
                  )}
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
                    {isSubmitting ? 'Updating password...' : 'Update password'}
                  </ThemedText>
                </Pressable>
              </View>
            )}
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
  pressed: {
    opacity: 0.72,
  },
});