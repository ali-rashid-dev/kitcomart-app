import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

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

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
      ]}>
      <View style={[styles.imageFrame, { backgroundColor: theme.accent }]}>
        {product.imageUrl ? (
          <Image
            accessibilityLabel={product.name}
            contentFit="cover"
            source={{ uri: product.imageUrl }}
            style={StyleSheet.absoluteFill}
            transition={180}
          />
        ) : (
          <ThemedText style={styles.imageFallback}>Fresh picks</ThemedText>
        )}
        {product.salePrice && Number(product.salePrice) < Number(product.price) ? (
          <View style={[styles.saleBadge, { backgroundColor: theme.destructive }]}>
            <ThemedText style={styles.saleBadgeText}>SALE</ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.details}>
        <ThemedText numberOfLines={1} themeColor="textSecondary" style={styles.category}>
          {product.brand?.name ?? product.category?.name ?? 'Grocery essentials'}
        </ThemedText>
        <ThemedText numberOfLines={2} style={styles.productName}>
          {product.name}
        </ThemedText>
        <View style={styles.priceRow}>
          <ThemedText style={[styles.price, { color: theme.secondary }]}>
            {formatPrice(product.effectivePrice)}
          </ThemedText>
          {product.salePrice && Number(product.salePrice) < Number(product.price) ? (
            <ThemedText themeColor="textSecondary" style={styles.oldPrice}>
              {formatPrice(product.price)}
            </ThemedText>
          ) : null}
        </View>
        <ThemedText
          style={[
            styles.availability,
            { color: product.availability === 'unavailable' ? theme.destructive : theme.successText },
          ]}>
          {product.availability === 'unavailable' ? 'Unavailable' : 'Available'}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: Spacing.three,
  },
  imageFrame: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imageFallback: {
    fontSize: 13,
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
  details: {
    gap: Spacing.one,
    padding: Spacing.three,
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
  oldPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  availability: {
    fontSize: 11,
    fontWeight: '700',
  },
});