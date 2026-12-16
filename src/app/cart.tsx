import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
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
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={cart.lines}
          keyExtractor={(line) => `${line.productId}:${line.variantId ?? 'simple'}`}
          renderItem={({ item: line }) => (
            <View
              style={[
                styles.itemCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
              ]}>
              <View style={[styles.itemImage, { backgroundColor: theme.accent }]}>
                {isImageUrl(line.image) && !failedImages.has(line.image) ? (
                  <Image
                    cachePolicy="memory-disk"
                    contentFit="contain"
                    onError={() => setFailedImages((current) => new Set(current).add(line.image))}
                    recyclingKey={`${line.productId}:${line.variantId ?? 'simple'}`}
                    source={{ uri: line.image }}
                    style={StyleSheet.absoluteFill}
                    transition={150}
                  />
                ) : (
                  <MaterialCommunityIcons color={theme.primary} name="basket-outline" size={27} />
                )}
              </View>
              <View style={styles.itemDetails}>
                <ThemedText numberOfLines={2} style={styles.itemName}>{line.name}</ThemedText>
                {line.unit ? (
                  <ThemedText numberOfLines={2} themeColor="textSecondary" style={styles.variantText}>
                    {line.unit}
                  </ThemedText>
                ) : null}
                <ThemedText style={[styles.itemPrice, { color: theme.secondary }]}>
                  {formatPrice(line.effectivePrice)}
                </ThemedText>
                <View style={styles.itemActions}>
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
                    style={styles.removeButton}>
                    <MaterialCommunityIcons color={theme.destructive} name="trash-can-outline" size={20} />
                  </Pressable>
                </View>
              </View>
            </View>
          )}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <View style={styles.header}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to shopping"
                  onPress={() => router.back()}
                  style={styles.backButton}>
                  <MaterialCommunityIcons color={theme.secondary} name="arrow-left" size={20} />
                </Pressable>
                <View>
                  <ThemedText style={styles.title}>Your cart</ThemedText>
                  <ThemedText themeColor="textSecondary">
                    {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}
                  </ThemedText>
                </View>
              </View>
              {cart.status === 'error' && cart.lines.length ? (
                <ThemedView type="backgroundElement" style={styles.loadError}>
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
              <ActivityIndicator color={theme.primary} style={styles.loader} />
            ) : cart.status === 'error' ? (
              <ThemedView type="backgroundElement" style={styles.messageCard}>
                <ThemedText style={styles.emptyTitle}>Could not load your cart</ThemedText>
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
              <ThemedView type="backgroundElement" style={styles.messageCard}>
                <MaterialCommunityIcons color={theme.secondary} name="cart-outline" size={40} />
                <ThemedText style={styles.emptyTitle}>Your cart is empty</ThemedText>
                <ThemedText themeColor="textSecondary">Add something you love to get started.</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/(tabs)/explore')}
                  style={[styles.shopButton, { backgroundColor: theme.primary }]}>
                  <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>
                    Browse products
                  </ThemedText>
                </Pressable>
              </ThemedView>
            )
          }
          ListFooterComponent={cart.lines.length ? (
            <View style={styles.listFooter}>
              {actionError ? (
                <ThemedText accessibilityRole="alert" style={{ color: theme.destructive }}>
                  {actionError}
                </ThemedText>
              ) : null}
              <View
                style={[
                  styles.summary,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
                ]}>
                <ThemedText style={styles.summaryTitle}>Order summary</ThemedText>
                {cart.totals.discountAmount > 0 ? (
                  <>
                    <View style={styles.summaryRow}>
                      <ThemedText themeColor="textSecondary">Original price</ThemedText>
                      <ThemedText themeColor="textSecondary" style={styles.strikethrough}>
                        {formatPrice(cart.totals.originalSubtotal)}
                      </ThemedText>
                    </View>
                    <View style={styles.summaryRow}>
                      <ThemedText style={{ color: theme.destructive }}>
                        Discount savings · {cart.totals.discountPercent}% off
                      </ThemedText>
                      <ThemedText style={{ color: theme.destructive }}>
                        − {formatPrice(cart.totals.discountAmount)}
                      </ThemedText>
                    </View>
                  </>
                ) : null}
                <View style={styles.summaryRow}>
                  <ThemedText themeColor="textSecondary">
                    Subtotal · {cart.totals.itemCount} {cart.totals.itemCount === 1 ? 'item' : 'items'}
                  </ThemedText>
                  <ThemedText>{formatPrice(cart.totals.subtotal)}</ThemedText>
                </View>
                <View style={styles.summaryRow}>
                  <ThemedText themeColor="textSecondary">Delivery fee</ThemedText>
                  <ThemedText style={cart.totals.deliveryFee === 0 ? { color: theme.successText } : undefined}>
                    {cart.totals.deliveryFee === 0 ? 'FREE' : formatPrice(cart.totals.deliveryFee)}
                  </ThemedText>
                </View>
                {cart.totals.subtotal > 0 ? (
                  <View style={styles.summaryRow}>
                    <ThemedText themeColor="textSecondary">Platform fee</ThemedText>
                    <ThemedText>{formatPrice(cart.totals.platformFee)}</ThemedText>
                  </View>
                ) : null}
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <ThemedText style={styles.totalLabel}>Total</ThemedText>
                  <ThemedText style={[styles.totalLabel, { color: theme.secondary }]}>
                    {formatPrice(cart.totals.total)}
                  </ThemedText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/(tabs)/explore')}
                  style={[styles.shopButton, { backgroundColor: theme.primary }]}>
                  <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>
                    Continue shopping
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    paddingBottom: 80,
  },
  listHeader: {
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  listFooter: {
    gap: Spacing.three,
    marginTop: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Fraunces',
    fontSize: 28,
    lineHeight: 34,
  },
  loader: {
    paddingVertical: Spacing.six,
  },
  messageCard: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: 16,
  },
  loadError: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 12,
  },
  emptyTitle: {
    fontFamily: 'Fraunces',
    fontSize: 21,
    textAlign: 'center',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: Spacing.two,
    marginBottom: Spacing.three,
  },
  itemImage: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 12,
  },
  itemDetails: {
    flex: 1,
    gap: Spacing.one,
  },
  itemName: {
    fontWeight: '700',
  },
  variantText: {
    fontSize: 11,
    lineHeight: 16,
  },
  itemPrice: {
    fontWeight: '700',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  removeButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: Spacing.three,
  },
  summaryTitle: {
    fontFamily: 'Fraunces',
    fontSize: 21,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#BEB3A5',
    paddingTop: Spacing.two,
    marginTop: Spacing.one,
  },
  totalLabel: {
    fontWeight: '700',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  shopButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.two,
  },
});
