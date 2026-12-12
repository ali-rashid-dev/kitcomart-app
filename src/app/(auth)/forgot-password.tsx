import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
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
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/password-reset';
import { useTheme } from '@/hooks/use-theme';
import { requestPasswordReset } from '@/lib/auth';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const [apiError, setApiError] = useState<string>();
  const [sent, setSent] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit({ email }: ForgotPasswordFormValues) {
    setApiError(undefined);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : 'Unable to send a reset link. Please try again.',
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
                {sent ? 'Check your email' : 'Forgot your password?'}
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                {sent
                  ? 'If an account exists for that email, a password reset link is on its way.'
                  : 'Enter the email address associated with your account.'}
              </ThemedText>
            </View>

            {sent ? (
              <Link href="./login" asChild>
                <Pressable accessibilityRole="button" style={[styles.submitButton, { backgroundColor: theme.primary }]}>
                  <ThemedText style={[styles.submitButtonText, { color: theme.primaryForeground }]}>Back to login</ThemedText>
                </Pressable>
              </Link>
            ) : (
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
                        returnKeyType="done"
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
                    {isSubmitting ? 'Sending link...' : 'Send reset link'}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            <Link href="./login" asChild>
              <Pressable accessibilityRole="link" style={styles.footerLink}>
                <ThemedText type="linkPrimary">Back to login</ThemedText>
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
  pressed: {
    opacity: 0.72,
  },
  footerLink: {
    alignSelf: 'center',
    marginTop: Spacing.four,
  },
});