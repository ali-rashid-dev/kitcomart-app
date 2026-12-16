import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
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
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
            keyboardShouldPersistTaps="handled">
            <AuthScreenHeader
              title={sent ? 'Check your email' : 'Forgot your password?'}
              subtitle={
                sent
                  ? 'If an account exists for that email, a password reset link is on its way.'
                  : 'Enter the email address associated with your account.'
              }
            />

            {sent ? (
              <Link href="./login" asChild>
                <Pressable accessibilityRole="button" className="min-h-[52px] items-center justify-center rounded-xl" style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>Back to login</ThemedText>
                </Pressable>
              </Link>
            ) : (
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
                        returnKeyType="done"
                        className="min-h-[52px] rounded-xl border px-4 text-base"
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
                    {isSubmitting ? 'Sending link...' : 'Send reset link'}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            <Link href="./login" asChild>
              <Pressable accessibilityRole="link" className="mt-6 self-center">
                <ThemedText type="linkPrimary">Back to login</ThemedText>
              </Pressable>
            </Link>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}