import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  ActivityIndicator,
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
import { useAuth } from '@/features/auth/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { customerApi, placeOrderSchema, type PlaceOrderInput } from '@/lib/api';
import { useAccountProfile } from '@/services/profile';
import { useCartState } from '@/services/cart-queries';

type FieldKey = keyof PlaceOrderInput;

export default function CheckoutScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const cart = useCartState();
  const profile = useAccountProfile(user?.id ?? null);
  const [form, setForm] = useState<PlaceOrderInput>({
    fullName: '',
    phone: '',
    house: '',
    street: '',
    area: '',
    city: '',
    postal: '',
    notes: '',
  });
  const [error, setError] = useState<string>();

  const mutation = useMutation({
    mutationFn: (input: PlaceOrderInput) => customerApi.placeOrder(input).then((result) => result.data),
    onSuccess: (order) => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({ pathname: '/(tabs)/orders', params: { placed: order.code } });
    },
  });

  const fieldErrors = useMemo(() => {
    const parsed = placeOrderSchema.safeParse(form);
    if (parsed.success) return {};
    return Object.fromEntries(
      parsed.error.issues
        .filter((issue) => typeof issue.path[0] === 'string')
        .map((issue) => [issue.path[0], issue.message]),
    ) as Partial<Record<FieldKey, string>>;
  }, [form]);

  function update(key: FieldKey, value: string) {
    setError(undefined);
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setError(undefined);
    const submittedForm: PlaceOrderInput = {
      ...form,
      fullName: form.fullName || profile.data?.name || '',
      phone: form.phone || profile.data?.phone || '',
      house: form.house || profile.data?.houseNo || '',
      street: form.street || profile.data?.street || '',
      area: form.area || profile.data?.area || '',
      city: form.city || profile.data?.city || '',
      postal: form.postal || profile.data?.postalCode || '',
    };
    setForm(submittedForm);
    const parsed = placeOrderSchema.safeParse(submittedForm);
    if (!parsed.success) {
      setError('Please complete all required delivery fields.');
      return;
    }
    try {
      await mutation.mutateAsync(parsed.data);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to place your order.');
    }
  }

  const fields: { key: FieldKey; label: string; placeholder: string }[] = [
    { key: 'fullName', label: 'Full name', placeholder: 'Full name' },
    { key: 'phone', label: 'Phone number', placeholder: '+92 300 1234567' },
    { key: 'house', label: 'House / apartment', placeholder: 'House or apartment number' },
    { key: 'street', label: 'Street', placeholder: 'Street name' },
    { key: 'area', label: 'Area', placeholder: 'Area or neighborhood' },
    { key: 'city', label: 'City', placeholder: 'Faisalabad' },
    { key: 'postal', label: 'Postal code', placeholder: '38000' },
  ];

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
          <ScrollView
            contentContainerClassName="gap-5 px-5 pb-10 pt-5"
            contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled">
            <View className="gap-1">
              <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primary }}>
                CHECKOUT
              </ThemedText>
              <ThemedText type="subtitle" className="text-[29px] leading-[37px]">Delivery details</ThemedText>
              <ThemedText themeColor="textSecondary">
                Confirm the address for your {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}.
              </ThemedText>
            </View>

            {cart.status === 'loading' ? (
              <ActivityIndicator color={theme.primary} className="py-16" />
            ) : cart.lines.length === 0 ? (
              <ThemedView type="backgroundElement" className="items-center gap-3 rounded-2xl p-6">
                <ThemedText className="font-display text-xl">Your cart is empty</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.replace('/(tabs)/explore')}
                  className="min-h-11 justify-center rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Browse products</ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <>
                <View className="gap-3 rounded-2xl border p-4" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                  {fields.map((field) => (
                    <View key={field.key} className="gap-1.5">
                      <ThemedText className="text-xs font-bold">{field.label}</ThemedText>
                      <TextInput
                        accessibilityLabel={field.label}
                        autoCapitalize={field.key === 'phone' ? 'none' : 'words'}
                        keyboardType={field.key === 'phone' || field.key === 'postal' ? 'phone-pad' : 'default'}
                        onChangeText={(value) => update(field.key, value)}
                        placeholder={field.placeholder}
                        placeholderTextColor={theme.textSecondary}
                        value={String(form[field.key] || (
                          field.key === 'fullName' ? profile.data?.name ?? '' :
                          field.key === 'phone' ? profile.data?.phone ?? '' :
                          field.key === 'house' ? profile.data?.houseNo ?? '' :
                          field.key === 'street' ? profile.data?.street ?? '' :
                          field.key === 'area' ? profile.data?.area ?? '' :
                          field.key === 'city' ? profile.data?.city ?? '' :
                          field.key === 'postal' ? profile.data?.postalCode ?? '' : ''
                        ))}
                        className="min-h-12 rounded-xl border px-3 text-sm"
                        style={{
                          backgroundColor: 'transparent',
                          borderColor: fieldErrors[field.key] ? theme.destructive : theme.backgroundSelected,
                          color: theme.text,
                        }}
                      />
                      {fieldErrors[field.key] ? (
                        <ThemedText className="text-xs" style={{ color: theme.destructive }}>
                          {fieldErrors[field.key]}
                        </ThemedText>
                      ) : null}
                    </View>
                  ))}
                  <View className="gap-1.5">
                    <ThemedText className="text-xs font-bold">Delivery notes <ThemedText themeColor="textSecondary">(optional)</ThemedText></ThemedText>
                    <TextInput
                      accessibilityLabel="Delivery notes"
                      maxLength={500}
                      multiline
                      onChangeText={(value) => update('notes', value)}
                      placeholder="Gate instructions or other delivery notes"
                      placeholderTextColor={theme.textSecondary}
                      value={form.notes ?? ''}
                      className="min-h-24 rounded-xl border px-3 py-3 text-sm"
                      style={{ backgroundColor: 'transparent', borderColor: theme.backgroundSelected, color: theme.text }}
                    />
                  </View>
                </View>

                {error ? (
                  <ThemedText accessibilityRole="alert" className="text-sm" style={{ color: theme.destructive }}>{error}</ThemedText>
                ) : null}

                <View className="rounded-2xl border p-4" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                  <View className="flex-row justify-between">
                    <ThemedText className="font-bold">Total</ThemedText>
                    <ThemedText className="font-bold" style={{ color: theme.secondary }}>
                      Rs {new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(cart.totals.total)}
                    </ThemedText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    disabled={mutation.isPending}
                    onPress={submit}
                    className="mt-4 min-h-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: mutation.isPending ? theme.backgroundSelected : theme.primary }}>
                    {mutation.isPending ? (
                      <ActivityIndicator color={theme.primaryForeground} />
                    ) : (
                      <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Place order</ThemedText>
                    )}
                  </Pressable>
                </View>
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}
