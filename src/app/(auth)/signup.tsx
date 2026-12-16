import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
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
import { useTheme } from '@/hooks/use-theme';
import { signupSchema, signupUser, type SignupFormValues } from '@/features/auth/signup';

type FieldName = keyof SignupFormValues;

const fields: {
  name: FieldName;
  label: string;
  placeholder: string;
  autoCapitalize?: 'none' | 'words';
  keyboardType?: 'default' | 'email-address';
  secureTextEntry?: boolean;
  textContentType: 'name' | 'emailAddress' | 'newPassword';
}[] = [
  {
    name: 'name',
    label: 'Full name',
    placeholder: 'Your full name',
    autoCapitalize: 'words',
    textContentType: 'name',
  },
  {
    name: 'email',
    label: 'Email',
    placeholder: 'you@example.com',
    autoCapitalize: 'none',
    keyboardType: 'email-address',
    textContentType: 'emailAddress',
  },
  {
    name: 'password',
    label: 'Password',
    placeholder: 'At least 8 characters',
    secureTextEntry: true,
    textContentType: 'newPassword',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    placeholder: 'Enter your password again',
    secureTextEntry: true,
    textContentType: 'newPassword',
  },
];

export default function SignupScreen() {
  const theme = useTheme();
  const [apiError, setApiError] = useState<string>();
  const [created, setCreated] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit({ name, email, password }: SignupFormValues) {
    setApiError(undefined);
    try {
      await signupUser({ name, email, password });
      setCreated(true);
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : 'Unable to create your account. Please try again.',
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
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 520, alignSelf: 'center', padding: 24 }}
            keyboardShouldPersistTaps="handled">
            <AuthScreenHeader
              title={created ? "You're all set" : 'Create your account'}
              subtitle={
                created
                  ? 'Your Kitcomart account has been created successfully.'
                  : 'Create an account to start shopping your everyday essentials.'
              }
            />

            {created ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/')}
                className="mt-1 min-h-[52px] items-center justify-center rounded-xl"
                style={({ pressed }) => ({ backgroundColor: theme.primary, opacity: pressed ? 0.72 : 1 })}>
                <ThemedText className="text-base font-bold" style={{ color: theme.primaryForeground }}>Continue</ThemedText>
              </Pressable>
            ) : (
              <View className="gap-4">
                {fields.map((field) => (
                  <View key={field.name} className="gap-2">
                    <ThemedText type="smallBold">{field.label}</ThemedText>
                    <Controller
                      control={control}
                      name={field.name}
                      render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                          accessibilityLabel={field.label}
                          autoCapitalize={field.autoCapitalize ?? 'none'}
                          autoComplete={
                            field.name === 'name'
                              ? 'name'
                              : field.name === 'email'
                                ? 'email'
                                : 'new-password'
                          }
                          keyboardType={field.keyboardType ?? 'default'}
                          onBlur={onBlur}
                          onChangeText={(text) => {
                            onChange(text);
                            setApiError(undefined);
                          }}
                          placeholder={field.placeholder}
                          placeholderTextColor={theme.textSecondary}
                          returnKeyType={field.name === 'confirmPassword' ? 'done' : 'next'}
                          secureTextEntry={field.secureTextEntry}
                          className="min-h-[52px] rounded-2xl border px-4 text-base"
                          style={{ backgroundColor: theme.surface, borderColor: errors[field.name] ? theme.alert : theme.border, color: theme.textPrimary }}
                          textContentType={field.textContentType}
                          value={value}
                        />
                      )}
                    />
                    {errors[field.name]?.message && (
                      <ThemedText className="text-sm" style={{ color: theme.alertText }}>
                        {errors[field.name]?.message}
                      </ThemedText>
                    )}
                  </View>
                ))}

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
                    {isSubmitting ? 'Creating account...' : 'Create account'}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            {!created && (
              <View className="mt-6 flex-row items-center justify-center gap-1">
                <ThemedText themeColor="textSecondary">Already have an account?</ThemedText>
                <Link href="./login" asChild>
                  <Pressable accessibilityRole="link">
                    <ThemedText type="linkPrimary" className="font-bold">
                      Log in
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}
