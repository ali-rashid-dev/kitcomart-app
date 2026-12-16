import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartQuantityControl } from '@/components/cart-quantity-control';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCartMutations, useCartState, type CartLine } from '@/services/cart-queries';

function formatPrice(value: number) {
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value)}`;
}

function isImageUrl(value: string) {
  return value.startsWith('https://') || value.startsWith('http://');
}

export default function CartScreen() {
  const theme = useTheme();
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const cart = useCartState();
  const cartMutations = useCartMutations();
  const [actionError, setActionError] = useState<string>();

  function removeItem(line: CartLine) {
    setActionError(undefined);
    void cartMutations
      .remove(line.productId, line.variantId)
      .catch((cause: unknown) => setActionError(
        cause instanceof Error ? cause.message : 'Unable to remove this item.',
      ));
  }

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <FlatList
          data={cart.lines}
          keyExtractor={(line) => `${line.productId}:${line.variantId ?? 'simple'}`}
          renderItem={({ item: line }) => (
            <View
              className="mb-4 flex-row items-start gap-2 rounded-2xl border p-2"
              style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
              <View className="h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-xl" style={{ backgroundColor: theme.accent }}>
                {isImageUrl(line.image) && !failedImages.has(line.image) ? (
                  <Image
                    cachePolicy="memory-disk"
                    contentFit="contain"
                    onError={() => setFailedImages((current) => new Set(current).add(line.image))}
                    recyclingKey={`${line.productId}:${line.variantId ?? 'simple'}`}
                    source={{ uri: line.image }}
                    style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
                    transition={150}
                  />
                ) : (
                  <MaterialCommunityIcons color={theme.primary} name="basket-outline" size={27} />
                )}
              </View>
              <View className="flex-1 gap-1">
                <ThemedText numberOfLines={2} className="font-bold">{line.name}</ThemedText>
                {line.unit ? (
                  <ThemedText numberOfLines={2} themeColor="textSecondary" className="text-[11px] leading-4">
                    {line.unit}
                  </ThemedText>
                ) : null}
                <ThemedText className="font-bold" style={{ color: theme.secondary }}>
                  {formatPrice(line.effectivePrice)}
                </ThemedText>
                <View className="mt-1 flex-row items-center gap-2">
                  <CartQuantityControl
                    productId={line.productId}
                    variantId={line.variantId}
                    quantity={line.quantity}
                    max={line.maxQuantity}
                    label={line.name}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${line.name} from cart`}
                    disabled={cartMutations.isPending}
                    onPress={() => removeItem(line)}
                    className="h-[42px] w-[42px] items-center justify-center">
                    <MaterialCommunityIcons color={theme.destructive} name="trash-can-outline" size={20} />
                  </Pressable>
                </View>
              </View>
            </View>
          )}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          contentContainerStyle={{ width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.three, paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="mb-4 gap-4">
              <View className="flex-row items-center gap-2">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to shopping"
                  onPress={() => router.back()}
                  className="h-[42px] w-[42px] items-center justify-center">
                  <MaterialCommunityIcons color={theme.secondary} name="arrow-left" size={20} />
                </Pressable>
                <View>
                  <ThemedText className="font-display text-[28px] leading-[34px]">Your cart</ThemedText>
                  <ThemedText themeColor="textSecondary">
                    {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}
                  </ThemedText>
                </View>
              </View>
              {cart.status === 'error' && cart.lines.length ? (
                <ThemedView type="backgroundElement" className="flex-row items-center justify-between gap-2 rounded-xl p-4">
                  <ThemedText>{cart.error}</ThemedText>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => cart.needsSignIn
                      ? router.replace('/(auth)/login')
                      : void cart.refetch()}>
                    <ThemedText type="linkPrimary">
                      {cart.needsSignIn ? 'Sign in to continue' : 'Retry'}
                    </ThemedText>
                  </Pressable>
                </ThemedView>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            cart.status === 'loading' ? (
              <ActivityIndicator color={theme.primary} className="py-16" />
            ) : cart.status === 'error' ? (
              <ThemedView type="backgroundElement" className="items-center gap-2 rounded-2xl p-6">
                <ThemedText className="text-center font-display text-[21px]">Could not load your cart</ThemedText>
                <ThemedText themeColor="textSecondary">{cart.error}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => cart.needsSignIn
                    ? router.replace('/(auth)/login')
                    : void cart.refetch()}>
                  <ThemedText type="linkPrimary">
                    {cart.needsSignIn ? 'Sign in to continue' : 'Try again'}
                  </ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <ThemedView type="backgroundElement" className="items-center gap-2 rounded-2xl p-6">
                <MaterialCommunityIcons color={theme.secondary} name="cart-outline" size={40} />
                <ThemedText className="text-center font-display text-[21px]">Your cart is empty</ThemedText>
                <ThemedText themeColor="textSecondary">Add something you love to get started.</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/(tabs)/explore')}
                  className="mt-2 min-h-[46px] items-center justify-center rounded-xl px-6"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                    Browse products
                  </ThemedText>
                </Pressable>
              </ThemedView>
            )
          }
          ListFooterComponent={cart.lines.length ? (
            <View className="mt-4 gap-4">
              {actionError ? (
                <ThemedText accessibilityRole="alert" style={{ color: theme.alertText }}>
                  {actionError}
                </ThemedText>
              ) : null}
              <View
                className="gap-2 rounded-2xl border p-4"
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <ThemedText className="font-display text-[21px]">Order summary</ThemedText>
                {cart.totals.discountAmount > 0 ? (
                  <>
                    <View className="flex-row items-center justify-between">
                      <ThemedText themeColor="textSecondary">Original price</ThemedText>
                      <ThemedText themeColor="textSecondary" className="line-through">
                        {formatPrice(cart.totals.originalSubtotal)}
                      </ThemedText>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <ThemedText style={{ color: theme.alertText }}>
                        Discount savings · {cart.totals.discountPercent}% off
                      </ThemedText>
                      <ThemedText style={{ color: theme.alertText }}>
                        − {formatPrice(cart.totals.discountAmount)}
                      </ThemedText>
                    </View>
                  </>
                ) : null}
                <View className="flex-row items-center justify-between">
                  <ThemedText themeColor="textSecondary">
                    Subtotal · {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}
                  </ThemedText>
                  <ThemedText>{formatPrice(cart.totals.subtotal)}</ThemedText>
                </View>
                <View className="flex-row items-center justify-between">
                  <ThemedText themeColor="textSecondary">Delivery fee</ThemedText>
                  <ThemedText style={cart.totals.deliveryFee === 0 ? { color: theme.successText } : undefined}>
                    {cart.totals.deliveryFee === 0 ? 'FREE' : formatPrice(cart.totals.deliveryFee)}
                  </ThemedText>
                </View>
                {cart.totals.subtotal > 0 ? (
                  <View className="flex-row items-center justify-between">
                    <ThemedText themeColor="textSecondary">Platform fee</ThemedText>
                    <ThemedText>{formatPrice(cart.totals.platformFee)}</ThemedText>
                  </View>
                ) : null}
                <View className="mt-1 flex-row items-center justify-between border-t border-border pt-2">
                  <ThemedText className="font-bold">Total</ThemedText>
                  <ThemedText className="font-bold" style={{ color: theme.secondary }}>
                    {formatPrice(cart.totals.total)}
                  </ThemedText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={cartMutations.isPending}
                  onPress={() => router.push('/checkout')}
                  className="mt-2 min-h-[46px] items-center justify-center rounded-xl px-6"
                  style={{ backgroundColor: cartMutations.isPending ? theme.backgroundSelected : theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                    {cartMutations.isPending ? 'Updating cart...' : 'Proceed to checkout'}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : undefined}
        />
      </SafeAreaView>
    </ThemedView>
  );
}
