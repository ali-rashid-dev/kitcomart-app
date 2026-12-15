import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CatalogProduct } from '@/services/catalog';

function formatPrice(value: string) {
  const amount = Number(value);
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function StoreProductCard({ product }: { product: CatalogProduct }) {
  const theme = useTheme();
  const isOnSale = Number(product.effectivePrice) < Number(product.price);
  const discountPercent = isOnSale
    ? Math.round((1 - Number(product.effectivePrice) / Number(product.price)) * 100)
    : 0;
  const availableVariantCount = product.variants.filter((variant) => variant.available).length;
  const isUnavailable = product.availability === 'unavailable';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${product.name} details`}
      onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: product.slug } })}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.imageFrame, { backgroundColor: theme.accent }]}>
        {product.imageUrl ? (
          <Image
            accessibilityLabel={product.name}
            contentFit="cover"
            source={{ uri: product.imageUrl }}
            style={[StyleSheet.absoluteFill, isUnavailable && styles.unavailableImage]}
            transition={180}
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
          {product.availability === 'untracked'
            ? 'Availability not tracked'
            : isUnavailable ? 'Unavailable' : 'Available'}
        </ThemedText>
        {product.variantsEnabled && product.variants.length > 0 ? (
          <ThemedText themeColor="textSecondary" style={styles.variantCount}>
            {availableVariantCount} {availableVariantCount === 1 ? 'option' : 'options'} available
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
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
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
});