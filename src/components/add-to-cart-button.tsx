import { router } from 'expo-router';
import { Check, LoaderCircle, ShoppingCart } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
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
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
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

  return (
    <View className="flex-1 gap-1">
      <Button
        accessibilityLabel={status === 'added' ? `${product.name} added to cart` : `Add ${product.name} to cart`}
        accessibilityState={{ disabled: disabled || status === 'loading' || cartMutations.isPending }}
        disabled={disabled || status === 'loading' || cartMutations.isPending}
        onPress={() => void addItem()}
        className={`min-h-[42px] rounded-xl px-2 ${
          status === 'error'
            ? ''
            : status === 'added'
              ? 'bg-secondary'
              : disabled
                ? 'bg-muted'
                : ''
        }`}
        variant={status === 'error' ? 'destructive' : status === 'added' ? 'secondary' : 'default'}>
        {status === 'added' ? (
          <Check color={theme.secondaryForeground} size={17} />
        ) : status === 'loading' || cartMutations.isPending ? (
          <LoaderCircle className="animate-spin" color={theme.primaryForeground} size={17} />
        ) : (
          <ShoppingCart color={disabled ? theme.textSecondary : theme.primaryForeground} size={17} />
        )}
        <Text numberOfLines={1} className="text-xs font-bold">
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
        </Text>
      </Button>
      {status === 'error' ? (
        <Text accessibilityRole="alert" className="text-center text-[10px] leading-[14px] text-alert-text">
          {feedback?.errorMessage} Try again.
        </Text>
      ) : null}
    </View>
  );
}
