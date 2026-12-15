import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { QuantityStepper } from '@/components/quantity-stepper';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { cartStore } from '@/services/cart';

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
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function updateQuantity(nextQuantity: number) {
    setError(undefined);
    setPending(true);
    try {
      await cartStore.updateQuantity(productId, nextQuantity, variantId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update this item.');
    } finally {
      setPending(false);
    }
  }

  return (
    <View style={styles.container}>
      <QuantityStepper
        value={quantity}
        onChange={updateQuantity}
        max={max}
        label={label}
        disabled={pending}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" style={[styles.error, { color: theme.destructive }]}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  error: {
    fontSize: 10,
    lineHeight: 14,
  },
});
