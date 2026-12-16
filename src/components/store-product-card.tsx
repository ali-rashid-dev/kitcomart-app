import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AddToCartButton } from '@/components/add-to-cart-button';
import { CartQuantityControl } from '@/components/cart-quantity-control';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCartLine } from '@/services/cart-queries';
import type { CatalogProduct } from '@/services/catalog';

function formatPrice(value: string) {
  const amount = Number(value);
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`;
}

function openProduct(slug: string) {
  router.push({ pathname: '/product/[slug]', params: { slug } });
}

export const StoreProductCard = memo(function StoreProductCard({
  product,
  width = '48%',
}: {
  product: CatalogProduct;
  width?: `${number}%`;
}) {
  const theme = useTheme();
  const { data: cartLine } = useCartLine(product.id);
  const imageUrl = product.thumbnailUrl ?? product.imageUrl;
  const [failedImageUrl, setFailedImageUrl] = useState<string>();
  const imageFailed = failedImageUrl === imageUrl;
  const isOnSale = Number(product.effectivePrice) < Number(product.price);
  const discountPercent = isOnSale
    ? Math.round((1 - Number(product.effectivePrice) / Number(product.price)) * 100)
    : 0;
  const availableVariantCount = product.variants.filter((variant) => variant.available).length;
  const isUnavailable = product.availability === 'unavailable' ||
    (product.variantsEnabled && availableVariantCount === 0);
  return (
    <View
      style={[
        styles.card,
        {
          width,
          backgroundColor: theme.backgroundElement,
          borderColor: theme.backgroundSelected,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name} details`}
        onPress={() => openProduct(product.slug)}
        style={({ pressed }) => pressed && styles.pressed}>
        <View style={[styles.imageFrame, { backgroundColor: theme.accent }]}>
          {imageUrl && !imageFailed ? (
            <Image
              accessibilityLabel={product.name}
              cachePolicy="memory-disk"
              contentFit="cover"
              onError={() => imageUrl && setFailedImageUrl(imageUrl)}
              recyclingKey={product.id}
              source={{ uri: imageUrl }}
              style={[StyleSheet.absoluteFill, isUnavailable && styles.unavailableImage]}
              transition={150}
            />
          ) : (
            <ThemedText style={styles.imageFallback}>Grocery essentials</ThemedText>
          )}
          {discountPercent > 0 ? (
            <View style={[styles.saleBadge, { backgroundColor: theme.destructive }]}>
              <ThemedText style={styles.saleBadgeText}>−{discountPercent}%</ThemedText>
            </View>
          ) : null}
          {isUnavailable ? (
            <View style={styles.unavailableBadge}>
              <ThemedText style={styles.unavailableBadgeText}>Unavailable</ThemedText>
            </View>
          ) : null}
        </View>
        <View style={styles.details}>
          <ThemedText numberOfLines={1} themeColor="textSecondary" style={styles.category}>
            {[product.brand?.name, product.category?.name].filter(Boolean).join(' · ') || 'Kitcomart'}
          </ThemedText>
          <ThemedText numberOfLines={2} style={styles.productName}>
            {product.name}
          </ThemedText>
          <View style={styles.priceRow}>
            {product.variantsEnabled ? (
              <ThemedText themeColor="textSecondary" style={styles.fromLabel}>From</ThemedText>
            ) : null}
            <ThemedText style={[styles.price, { color: theme.secondary }]}>
              {formatPrice(product.effectivePrice)}
            </ThemedText>
            {isOnSale ? (
              <ThemedText themeColor="textSecondary" style={styles.oldPrice}>
                {formatPrice(product.price)}
              </ThemedText>
            ) : null}
          </View>
          {discountPercent > 0 ? (
            <ThemedText style={[styles.discount, { color: theme.destructive }]}>
              {discountPercent}% off
            </ThemedText>
          ) : null}
          <ThemedText
            style={[
              styles.availability,
              { color: isUnavailable ? theme.destructive : theme.successText },
            ]}>
            {isUnavailable ? 'Unavailable' : 'Available'}
          </ThemedText>
          {product.variantsEnabled && product.variants.length > 0 ? (
            <ThemedText themeColor="textSecondary" style={styles.variantCount}>
              {availableVariantCount} {availableVariantCount === 1 ? 'option' : 'options'} available
            </ThemedText>
          ) : null}
        </View>
      </Pressable>

      <View style={styles.actions}>
        {product.variantsEnabled ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Choose options for ${product.name}`}
            accessibilityState={{ disabled: isUnavailable }}
            disabled={isUnavailable}
            onPress={() => openProduct(product.slug)}
            style={({ pressed }) => [
              styles.optionsButton,
              { backgroundColor: isUnavailable ? theme.backgroundSelected : theme.primary },
              pressed && !isUnavailable && styles.actionPressed,
            ]}>
            <MaterialCommunityIcons
              color={isUnavailable ? theme.textSecondary : theme.primaryForeground}
              name="format-list-bulleted"
              size={17}
            />
            <ThemedText
              numberOfLines={1}
              style={[
                styles.actionLabel,
                { color: isUnavailable ? theme.textSecondary : theme.primaryForeground },
              ]}>
              Options
            </ThemedText>
          </Pressable>
        ) : cartLine && !isUnavailable ? (
          <CartQuantityControl
            productId={product.id}
            quantity={cartLine.quantity}
            max={cartLine.maxQuantity}
            label={product.name}
          />
        ) : (
          <AddToCartButton
            disabled={isUnavailable}
            product={product}
          />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    marginBottom: Spacing.three,
    shadowColor: '#3D342A',
    shadowOpacity: 0.055,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  imageFrame: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imageFallback: {
    fontSize: 13,
    textAlign: 'center',
    padding: Spacing.two,
  },
  saleBadge: {
    position: 'absolute',
    left: Spacing.two,
    top: Spacing.two,
    borderRadius: 6,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  saleBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  unavailableBadge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingVertical: Spacing.one,
    backgroundColor: 'rgba(43,36,32,0.82)',
  },
  unavailableBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  unavailableImage: {
    opacity: 0.45,
  },
  details: {
    gap: Spacing.one,
    padding: 14,
  },
  category: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  productName: {
    minHeight: 42,
    fontFamily: 'Fraunces',
    fontSize: 15,
    lineHeight: 21,
  },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: Spacing.two,
  },
  price: {
    fontFamily: 'Fraunces',
    fontSize: 18,
    fontWeight: '700',
  },
  fromLabel: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  discount: {
    fontSize: 10,
    fontWeight: '700',
  },
  variantCount: {
    fontSize: 10,
  },
  oldPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  availability: {
    fontSize: 11,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  optionsButton: {
    minHeight: 42,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 12,
    paddingHorizontal: Spacing.two,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.98 }],
  },
  pressed: {
    opacity: 0.82,
  },
});
