import { useState } from 'react';
import { View } from 'react-native';

import { QuantityStepper } from '@/components/quantity-stepper';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCartMutations } from '@/services/cart-queries';

export function CartQuantityControl({
  productId,
  variantId,
  quantity,
  max = 99,
  label,
}: {
  productId: string;
  variantId?: string | null;
  quantity: number;
  max?: number;
  label: string;
}) {
  const theme = useTheme();
  const cartMutations = useCartMutations();
  const [error, setError] = useState<string>();

  async function updateQuantity(nextQuantity: number) {
    setError(undefined);
    try {
      await cartMutations.updateQuantity(productId, nextQuantity, variantId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update this item.');
    }
  }

  return (
    <View className="gap-1">
      <QuantityStepper
        value={quantity}
        onChange={updateQuantity}
        max={max}
        label={label}
        disabled={cartMutations.isPending}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" className="text-[10px] leading-[14px]" style={{ color: theme.destructive }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}
