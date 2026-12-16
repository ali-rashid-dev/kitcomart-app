import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AddToCartButton } from '@/components/add-to-cart-button';
import { CartQuantityControl } from '@/components/cart-quantity-control';
import { ThemedText } from '@/components/themed-text';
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
  const { data: cartLine } = useCartLine(product.id, null);
  const imageUrl = product.imageUrl;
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
      className="mb-4 overflow-hidden rounded-[18px] border shadow-md"
      style={{ width, backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name} details`}
        onPress={() => openProduct(product.slug)}
        style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}>
        <View className="aspect-square items-center justify-center overflow-hidden" style={{ backgroundColor: theme.accent }}>
          {imageUrl && !imageFailed ? (
            <Image
              accessibilityLabel={product.name}
              cachePolicy="memory-disk"
              contentFit="cover"
              onError={() => imageUrl && setFailedImageUrl(imageUrl)}
              recyclingKey={product.id}
              source={{ uri: imageUrl }}
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: isUnavailable ? 0.45 : 1 }}
              transition={150}
            />
          ) : (
            <ThemedText className="p-2 text-center text-[13px]">Grocery essentials</ThemedText>
          )}
          {discountPercent > 0 ? (
            <View className="absolute left-2 top-2 rounded-md px-2 py-1" style={{ backgroundColor: theme.destructive }}>
              <ThemedText className="text-[10px] font-bold text-white">−{discountPercent}%</ThemedText>
            </View>
          ) : null}
          {isUnavailable ? (
            <View className="absolute bottom-0 left-0 right-0 items-center bg-[#2B2420D1] py-1">
              <ThemedText className="text-[10px] font-bold uppercase tracking-[0.6px] text-white">Unavailable</ThemedText>
            </View>
          ) : null}
        </View>
        <View className="gap-1 p-[14px]">
          <ThemedText numberOfLines={1} themeColor="textSecondary" className="text-[10px] font-bold uppercase">
            {[product.brand?.name, product.category?.name].filter(Boolean).join(' · ') || 'Kitcomart'}
          </ThemedText>
          <ThemedText numberOfLines={2} className="min-h-[42px] font-display text-[15px] leading-[21px]">
            {product.name}
          </ThemedText>
          <View className="flex-row flex-wrap items-baseline gap-x-2">
            {product.variantsEnabled ? (
              <ThemedText themeColor="textSecondary" className="text-[9px] font-bold uppercase">From</ThemedText>
            ) : null}
            <ThemedText className="font-display text-lg font-bold" style={{ color: theme.secondary }}>
              {formatPrice(product.effectivePrice)}
            </ThemedText>
            {isOnSale ? (
              <ThemedText themeColor="textSecondary" className="text-[11px] line-through">
                {formatPrice(product.price)}
              </ThemedText>
            ) : null}
          </View>
          {discountPercent > 0 ? (
            <ThemedText className="text-[10px] font-bold" style={{ color: theme.destructive }}>
              {discountPercent}% off
            </ThemedText>
          ) : null}
          <ThemedText
            className="text-[11px] font-bold"
            style={{ color: isUnavailable ? theme.destructive : theme.successText }}>
            {isUnavailable ? 'Unavailable' : 'Available'}
          </ThemedText>
          {product.variantsEnabled && product.variants.length > 0 ? (
            <ThemedText themeColor="textSecondary" className="text-[10px]">
              {availableVariantCount} {availableVariantCount === 1 ? 'option' : 'options'} available
            </ThemedText>
          ) : null}
        </View>
      </Pressable>

      <View className="flex-row px-[14px] pb-[14px]">
        {product.variantsEnabled ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Choose options for ${product.name}`}
            accessibilityState={{ disabled: isUnavailable }}
            disabled={isUnavailable}
            onPress={() => openProduct(product.slug)}
            className="min-h-[42px] flex-1 flex-row items-center justify-center gap-2 rounded-xl px-2"
            style={({ pressed }) => ({
              backgroundColor: isUnavailable ? theme.backgroundSelected : theme.primary,
              opacity: pressed && !isUnavailable ? 0.84 : 1,
              transform: [{ scale: pressed && !isUnavailable ? 0.98 : 1 }],
            })}>
            <MaterialCommunityIcons
              color={isUnavailable ? theme.textSecondary : theme.primaryForeground}
              name="format-list-bulleted"
              size={17}
            />
            <ThemedText
              numberOfLines={1}
              className="text-xs font-bold"
              style={{ color: isUnavailable ? theme.textSecondary : theme.primaryForeground }}>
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
