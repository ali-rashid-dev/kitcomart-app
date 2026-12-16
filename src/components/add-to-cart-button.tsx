import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ApiRequestError } from '@/services/api';
import { useCartMutations } from '@/services/cart-queries';
import type { CatalogProduct } from '@/services/catalog';

export function AddToCartButton({
  product,
  quantity = 1,
  variantId,
  disabled = false,
}: {
  product: CatalogProduct;
  quantity?: number;
  variantId?: string;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const cartMutations = useCartMutations();
  const [feedback, setFeedback] = useState<{
    productId: string;
    variantId?: string;
    requestId: number;
    status: 'loading' | 'added' | 'error';
    errorMessage?: string;
  } | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);
  const currentItem = useRef({ productId: product.id, variantId });
  useLayoutEffect(() => {
    currentItem.current = { productId: product.id, variantId };
  }, [product.id, variantId]);
  const status =
    feedback?.productId === product.id && feedback.variantId === variantId
      ? feedback.status
      : 'idle';

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  async function addItem() {
    if (disabled || status === 'loading' || cartMutations.isPending) return;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    const request = ++requestId.current;
    const submittedItem = { productId: product.id, variantId };
    const isCurrentItem = () =>
      request === requestId.current &&
      currentItem.current.productId === submittedItem.productId &&
      currentItem.current.variantId === submittedItem.variantId;
    setFeedback({ ...submittedItem, requestId: request, status: 'loading' });
    try {
      const added = await cartMutations.add(product, quantity, variantId);
      if (!isCurrentItem()) return;
      if (!added) {
        setFeedback(null);
        return;
      }
      setFeedback({ ...submittedItem, requestId: request, status: 'added' });
      resetTimer.current = setTimeout(() => {
        if (request === requestId.current) setFeedback(null);
      }, 1600);
    } catch (cause) {
      if (!isCurrentItem()) return;
      if (cause instanceof ApiRequestError && cause.status === 401) {
        setFeedback({
          ...submittedItem,
          requestId: request,
          status: 'error',
          errorMessage: 'Sign in to add items to your cart.',
        });
        router.replace('/(auth)/login');
      } else {
        setFeedback({
          ...submittedItem,
          requestId: request,
          status: 'error',
          errorMessage: cause instanceof Error ? cause.message : 'Unable to add this item.',
        });
      }
    }
  }

  const backgroundColor = disabled
    ? theme.backgroundSelected
    : status === 'added'
      ? theme.success
      : status === 'error'
        ? theme.destructive
        : theme.primary;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status === 'added' ? `${product.name} added to cart` : `Add ${product.name} to cart`}
        accessibilityState={{ disabled: disabled || status === 'loading' || cartMutations.isPending }}
        disabled={disabled || status === 'loading' || cartMutations.isPending}
        onPress={() => void addItem()}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor, opacity: pressed ? 0.84 : 1 },
        ]}>
        <MaterialCommunityIcons
          color={disabled ? theme.textSecondary : theme.primaryForeground}
          name={status === 'added' ? 'check' : status === 'loading' || cartMutations.isPending ? 'loading' : 'cart-plus'}
          size={18}
        />
        <ThemedText
          numberOfLines={1}
          style={[
            styles.label,
            { color: disabled ? theme.textSecondary : theme.primaryForeground },
          ]}>
          {status === 'loading'
            ? 'Adding…'
            : cartMutations.isPending
              ? 'Updating…'
            : status === 'added'
              ? 'Added!'
              : status === 'error'
                ? 'Try again'
                : disabled
                  ? 'Unavailable'
                  : 'Add to cart'}
        </ThemedText>
      </Pressable>
      {status === 'error' ? (
        <ThemedText accessibilityRole="alert" style={[styles.error, { color: theme.destructive }]}>
          {feedback?.errorMessage} Try again.
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.one,
  },
  button: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 12,
    paddingHorizontal: Spacing.two,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  error: {
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
  },
});
