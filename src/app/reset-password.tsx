import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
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
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
            keyboardShouldPersistTaps="handled">
            <View className="mb-8 gap-2">
              <ThemedText className="text-base font-bold tracking-[0.6px]" style={{ color: theme.primaryText }}>Kitcomart</ThemedText>
              <ThemedText type="subtitle" className="text-[32px] leading-[38px]">
                {complete
                  ? 'Password updated'
                  : hasInvalidLink
                    ? 'Reset link unavailable'
                    : 'Set a new password'}
              </ThemedText>
              <ThemedText themeColor="textSecondary" className="text-base">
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
                className="min-h-[52px] items-center justify-center rounded-xl"
                style={({ pressed }) => ({ backgroundColor: theme.primary, opacity: pressed ? 0.72 : 1 })}>
                <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>
                  {complete ? 'Go to login' : 'Back to login'}
                </ThemedText>
              </Pressable>
            ) : (
              <View className="gap-4">
                <View className="gap-2">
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
                        className="min-h-[52px] rounded-xl border px-4 text-base"
                        style={{ backgroundColor: theme.surface, borderColor: errors.password ? theme.alert : theme.border, color: theme.textPrimary }}
                        textContentType="newPassword"
                        value={value}
                      />
                    )}
                  />
                  {errors.password?.message && (
                    <ThemedText className="text-sm" style={{ color: theme.alertText }}>{errors.password.message}</ThemedText>
                  )}
                </View>

                <View className="gap-2">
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
                        className="min-h-[52px] rounded-xl border px-4 text-base"
                        style={{ backgroundColor: theme.surface, borderColor: errors.confirmPassword ? theme.alert : theme.border, color: theme.textPrimary }}
                        textContentType="newPassword"
                        value={value}
                      />
                    )}
                  />
                  {errors.confirmPassword?.message && (
                    <ThemedText className="text-sm" style={{ color: theme.alertText }}>
                      {errors.confirmPassword.message}
                    </ThemedText>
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