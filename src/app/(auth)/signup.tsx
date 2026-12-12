import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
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
                {created ? "You're all set" : 'Create your account'}
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                {created
                  ? 'Your Kitcomart account has been created successfully.'
                  : 'Sign up to get started with Kitcomart.'}
              </ThemedText>
            </View>

            {created ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/')}
                style={({ pressed }) => [styles.submitButton, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
                <ThemedText style={[styles.submitButtonText, { color: theme.primaryForeground }]}>Continue</ThemedText>
              </Pressable>
            ) : (
              <View style={styles.form}>
                {fields.map((field) => (
                  <View key={field.name} style={styles.field}>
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
                          style={[
                            styles.input,
                            {
                              backgroundColor: theme.backgroundElement,
                              borderColor: errors[field.name] ? '#D92D20' : theme.backgroundSelected,
                              color: theme.text,
                            },
                          ]}
                          textContentType={field.textContentType}
                          value={value}
                        />
                      )}
                    />
                    {errors[field.name]?.message && (
                      <ThemedText style={styles.errorText}>
                        {errors[field.name]?.message}
                      </ThemedText>
                    )}
                  </View>
                ))}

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
                    {isSubmitting ? 'Creating account...' : 'Create account'}
                  </ThemedText>
                </Pressable>
              </View>
            )}

            {!created && (
              <View style={styles.footer}>
                <ThemedText themeColor="textSecondary">Already have an account?</ThemedText>
                <Link href="./login" asChild>
                  <Pressable accessibilityRole="link">
                    <ThemedText type="linkPrimary" style={styles.signInLink}>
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.four,
  },
  signInLink: {
    fontWeight: '700',
  },
});
