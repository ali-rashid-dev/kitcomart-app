import { useEffect, useMemo, useRef, useState } from 'react';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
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
import { ApiRequestError } from '@/services/api';
import { useCartState, waitForCartMutations } from '@/services/cart-queries';
import { queryKeys } from '@/services/query-client';
import { authClient } from '@/lib/auth-client';

type FieldKey = keyof PlaceOrderInput;

export default function CheckoutScreen() {
  const { user } = useAuth();
  const accountId = user?.id ?? null;

  return <CheckoutForm key={accountId ?? 'signed-out'} accountId={accountId} />;
}

function CheckoutForm({ accountId }: { accountId: string | null }) {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const cart = useCartState();
  const profile = useAccountProfile(accountId);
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
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [touchedFieldKeys, setTouchedFieldKeys] = useState<Set<FieldKey>>(() => new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);
  const touchedFields = useRef(new Set<FieldKey>());
  const seededAccountId = useRef<string | null>(null);

  useEffect(() => {
    if (!profile.data || !accountId || seededAccountId.current === accountId) return;
    const seededId = accountId;
    const profileData = profile.data;
    const frame = requestAnimationFrame(() => {
      if (seededAccountId.current === seededId) return;
      seededAccountId.current = seededId;
      setForm((current) => ({
        fullName: touchedFields.current.has('fullName') ? current.fullName : profileData.name,
        phone: touchedFields.current.has('phone') ? current.phone : profileData.phone ?? '',
        house: touchedFields.current.has('house') ? current.house : profileData.houseNo ?? '',
        street: touchedFields.current.has('street') ? current.street : profileData.street ?? '',
        area: touchedFields.current.has('area') ? current.area : profileData.area ?? '',
        city: touchedFields.current.has('city') ? current.city : profileData.city ?? '',
        postal: touchedFields.current.has('postal') ? current.postal : profileData.postalCode ?? '',
        notes: touchedFields.current.has('notes') ? current.notes : current.notes,
      }));
    });
    return () => cancelAnimationFrame(frame);
  }, [accountId, profile.data]);

  const mutation = useMutation({
    mutationFn: async (variables: {
      input: PlaceOrderInput;
      accountId: string;
      authCookie: string;
    }) => {
      await verifyAccountCookie(variables.accountId, variables.authCookie);
      return customerApi
        .placeOrder(variables.input, variables.authCookie)
        .then((result) => result.data);
    },
    onSuccess: (order) => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (accountId) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.orders(accountId) });
        void queryClient.invalidateQueries({ queryKey: queryKeys.cart(accountId) });
      }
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
    markTouched(key);
    setError(undefined);
    setForm((current) => ({ ...current, [key]: value }));
  }

  function markTouched(key: FieldKey) {
    touchedFields.current.add(key);
    setTouchedFieldKeys((current) => {
      if (current.has(key)) return current;
      const next = new Set(current);
      next.add(key);
      return next;
    });
  }

  async function submit() {
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setIsSubmitting(true);
    setError(undefined);
    try {
      if (!accountId) {
        throw new ApiRequestError('Sign in before placing your order.', 401, 'UNAUTHORIZED');
      }
      const parsed = placeOrderSchema.safeParse(form);
      if (!parsed.success) {
        setHasAttemptedSubmit(true);
        setError('Please complete all required delivery fields.');
        return;
      }
      const authCookie = await getAccountCookie(accountId);
      const cartMutationErrors = await waitForCartMutations(queryClient, accountId);
      if (cartMutationErrors.length) {
        setError(cartMutationErrors[0].message);
        return;
      }
      await verifyAccountCookie(accountId, authCookie);
      const refreshedCart = (await customerApi.cart(undefined, authCookie)).data;
      queryClient.setQueryData(queryKeys.cart(accountId), refreshedCart);
      if (refreshedCart.totals.total !== cart.totals.total) {
        setError('Your cart total changed. Review the updated total before placing your order.');
        return;
      }
      if (refreshedCart.lines.length === 0) {
        setError('Your cart is empty. Add items before placing your order.');
        return;
      }
      await mutation.mutateAsync({ input: parsed.data, accountId, authCookie });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to place your order.');
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }

  }

  async function getAccountCookie(accountId: string): Promise<string> {
    const authCookie = await authClient.getCookie();
    if (!authCookie) {
      throw new ApiRequestError('Your account changed before checkout could continue.', 401, 'STALE_ACCOUNT');
    }
    await verifyAccountCookie(accountId, authCookie);
    return authCookie;
  }

  async function verifyAccountCookie(accountId: string, authCookie: string): Promise<void> {
    const { data: session, error } = await authClient.getSession({
      query: { disableCookieCache: true },
    });
    if (error || session?.user.id !== accountId || (await authClient.getCookie()) !== authCookie) {
      throw new ApiRequestError('Your account changed before checkout could continue.', 401, 'STALE_ACCOUNT');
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
              <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primaryText }}>
                CHECKOUT
              </ThemedText>
              <ThemedText type="subtitle" className="text-[29px] leading-[37px]">Delivery details</ThemedText>
              <ThemedText themeColor="textSecondary">
                Confirm the address for your {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}.
              </ThemedText>
            </View>

            {cart.status === 'loading' ? (
              <ActivityIndicator color={theme.primary} className="py-16" />
            ) : cart.status === 'error' && cart.lines.length === 0 ? (
              <ThemedView type="backgroundElement" className="items-center gap-3 rounded-2xl p-6">
                <ThemedText accessibilityRole="alert" className="text-center font-display text-xl">
                  Could not load your cart
                </ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center">{cart.error}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => cart.needsSignIn
                    ? router.replace('/(auth)/login')
                    : void cart.refetch()}
                  className="min-h-11 justify-center rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                    {cart.needsSignIn ? 'Sign in to continue' : 'Try again'}
                  </ThemedText>
                </Pressable>
              </ThemedView>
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
                  {fields.map((field) => {
                    const visibleError = hasAttemptedSubmit || touchedFieldKeys.has(field.key)
                      ? fieldErrors[field.key]
                      : undefined;
                    return (
                      <View key={field.key} className="gap-1.5">
                        <ThemedText className="text-xs font-bold">{field.label}</ThemedText>
                        <TextInput
                          accessibilityLabel={field.label}
                          autoCapitalize={field.key === 'phone' ? 'none' : 'words'}
                          keyboardType={field.key === 'phone' || field.key === 'postal' ? 'phone-pad' : 'default'}
                          onBlur={() => markTouched(field.key)}
                          onChangeText={(value) => update(field.key, value)}
                          placeholder={field.placeholder}
                          placeholderTextColor={theme.textSecondary}
                          value={String(form[field.key] ?? '')}
                          className="min-h-12 rounded-xl border px-3 text-sm"
                          style={{
                            backgroundColor: 'transparent',
                            borderColor: visibleError ? theme.destructive : theme.backgroundSelected,
                            color: theme.text,
                          }}
                        />
                        {visibleError ? (
                          <ThemedText className="text-xs" style={{ color: theme.alertText }}>
                            {visibleError}
                          </ThemedText>
                        ) : null}
                      </View>
                    );
                  })}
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
                  <ThemedText accessibilityRole="alert" className="text-sm" style={{ color: theme.alertText }}>{error}</ThemedText>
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
                    disabled={isSubmitting || mutation.isPending}
                    onPress={submit}
                    className="mt-4 min-h-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: isSubmitting || mutation.isPending ? theme.backgroundSelected : theme.primary }}>
                    {isSubmitting || mutation.isPending ? (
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
