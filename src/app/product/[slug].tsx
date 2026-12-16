import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddToCartButton } from '@/components/add-to-cart-button';
import { CartQuantityControl } from '@/components/cart-quantity-control';
import { QuantityStepper } from '@/components/quantity-stepper';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCartState } from '@/services/cart-queries';
import { getProduct } from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

function formatPrice(value: string) {
  const amount = Number(value);
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`;
}

function formatVariantAttributes(attributes: Record<string, string>) {
  const entries = Object.entries(attributes);
  if (!entries.length) return 'Variant option';
  return entries
    .map(([key, value]) => `${key.replace(/([A-Z])/g, ' $1')}: ${value}`)
    .join(' · ');
}

export default function ProductDetailsScreen() {
  const theme = useTheme();
  const cart = useCartState();
  const { slug: slugParam } = useLocalSearchParams<{ slug?: string | string[] }>();
  const slug = typeof slugParam === 'string' ? slugParam : undefined;
  const [selectedVariantId, setSelectedVariantId] = useState<string>();
  const [quantity, setQuantity] = useState(1);
  const [failedImageUrl, setFailedImageUrl] = useState<string>();
  const productQuery = useQuery({
    queryKey: queryKeys.product(slug ?? ''),
    queryFn: ({ signal }) => getProduct(slug!, signal),
    enabled: Boolean(slug),
    staleTime: 10 * 60 * 1000,
  });
  const loading = Boolean(slug) && productQuery.isPending;
  const product = productQuery.data;
  const error = !slug
    ? 'This product link is invalid.'
    : productQuery.error instanceof Error
      ? productQuery.error.message
      : undefined;
  const selectedVariant = product?.variantsEnabled
    ? product.variants.find((variant) => variant.id === selectedVariantId) ??
      product.variants.find((variant) => variant.available)
    : undefined;
  const imageUrl =
    selectedVariant?.imageUrl ??
    product?.imageUrl;
  const imageFailed = failedImageUrl === imageUrl;
  const variantAttributeNames = product?.variantsEnabled
    ? [...new Set(product.variants.flatMap((variant) => Object.keys(variant.attributes)))]
    : [];
  const displayedPrice = selectedVariant?.effectivePrice ?? product?.effectivePrice;
  const regularPrice = selectedVariant?.price ?? product?.price;
  const salePrice = selectedVariant?.salePrice ?? product?.salePrice;
  const isOnSale = Boolean(
    displayedPrice &&
    regularPrice &&
    Number(displayedPrice) < Number(regularPrice) &&
    salePrice,
  );
  const availability = product?.variantsEnabled
    ? selectedVariant?.available
      ? 'Available'
      : 'Unavailable'
    : product?.availability === 'untracked'
      ? 'Availability not tracked'
      : product?.availability === 'available'
        ? 'Available'
        : 'Unavailable';
  const canPurchase = Boolean(
    product &&
    product.availability !== 'unavailable' &&
    (!product.variantsEnabled || selectedVariant?.available),
  );
  const cartLine = product
    ? cart.lines.find((line) =>
        line.productId === product.id &&
        line.variantId === (product.variantsEnabled ? selectedVariant?.id ?? null : null))
    : undefined;

  function selectVariantAttribute(name: string, value: string) {
    if (!product?.variantsEnabled) return;
    const matches = product.variants.filter(
      (variant) =>
        variant.available &&
        variant.attributes[name] === value &&
        Object.entries(selectedVariant?.attributes ?? {}).every(
          ([selectedName, selectedValue]) =>
            selectedName === name || variant.attributes[selectedName] === selectedValue,
        ),
    );
    const nextVariant =
      matches[0] ?? product.variants.find((variant) => variant.available && variant.attributes[name] === value);
    if (nextVariant) setSelectedVariantId(nextVariant.id);
  }

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{ width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.four, paddingTop: Spacing.three, paddingBottom: 112, gap: Spacing.four }}
          showsVerticalScrollIndicator={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            className="min-h-11 self-start justify-center">
            <ThemedText style={{ color: theme.secondary, fontWeight: '700' }}>‹  Back to browsing</ThemedText>
          </Pressable>

          {loading ? (
            <ActivityIndicator color={theme.primary} className="py-16" />
          ) : error ? (
            <ThemedView type="backgroundElement" className="items-start gap-2 rounded-xl p-6">
              <ThemedText className="font-display text-xl">Product details unavailable</ThemedText>
              <ThemedText themeColor="textSecondary">{error}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => void productQuery.refetch()}
                className="mt-2 min-h-11 justify-center rounded-[10px] px-4"
                style={{ backgroundColor: theme.primary }}>
                <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Try again</ThemedText>
              </Pressable>
            </ThemedView>
          ) : product ? (
            <>
              <View className="max-h-[420px] w-full aspect-square items-center justify-center overflow-hidden rounded-xl" style={{ backgroundColor: theme.accent }}>
                {imageUrl && !imageFailed ? (
                  <Image
                    accessibilityLabel={product.name}
                    cachePolicy="memory-disk"
                    contentFit="contain"
                    onError={() => imageUrl && setFailedImageUrl(imageUrl)}
                    recyclingKey={selectedVariant?.id ?? product.id}
                    source={{ uri: imageUrl }}
                    style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
                    transition={150}
                  />
                ) : (
                  <ThemedText themeColor="textSecondary">Product image unavailable</ThemedText>
                )}
              </View>

              <View className="gap-2">
                <ThemedText className="text-[10px] font-bold uppercase" style={{ color: theme.primary }}>
                  {product.brand?.name ?? product.category?.name ?? 'GROCERY ESSENTIALS'}
                </ThemedText>
                <ThemedText className="font-display text-[30px] leading-[37px]">{product.name}</ThemedText>
                {product.category ? (
                  <ThemedText themeColor="textSecondary">{product.category.name}</ThemedText>
                ) : null}
                {displayedPrice ? (
                  <View className="mt-1 flex-row items-baseline gap-x-2">
                    <ThemedText className="font-display text-[26px] font-bold" style={{ color: theme.secondary }}>
                      {formatPrice(displayedPrice)}
                    </ThemedText>
                    {isOnSale && regularPrice ? (
                      <ThemedText themeColor="textSecondary" className="text-sm line-through">
                        {formatPrice(regularPrice)}
                      </ThemedText>
                    ) : null}
                    {isOnSale ? (
                      <ThemedText className="rounded-lg bg-[#C9483A1A] px-2 py-1 text-[10px] font-bold" style={{ color: theme.destructive }}>SALE</ThemedText>
                    ) : null}
                  </View>
                ) : null}
                <ThemedText
                  className="text-[13px] font-bold"
                  style={{ color: availability === 'Unavailable' ? theme.destructive : theme.successText }}>
                  {availability}
                </ThemedText>
              </View>

              {product.variantsEnabled ? (
                <View className="gap-4">
                  <ThemedText className="font-display text-[21px]">Choose your option</ThemedText>
                  {variantAttributeNames.length ? (
                    variantAttributeNames.map((name) => {
                      const options = [
                        ...new Set(product.variants.map((variant) => variant.attributes[name]).filter(Boolean)),
                      ];
                      return (
                        <View key={name} className="gap-2">
                          <ThemedText className="text-sm font-bold capitalize">
                            {name.replace(/([A-Z])/g, ' $1')}
                            {selectedVariant?.attributes[name] ? (
                              <ThemedText themeColor="textSecondary">
                                {' · '}{selectedVariant.attributes[name]}
                              </ThemedText>
                            ) : null}
                          </ThemedText>
                          <View className="flex-row flex-wrap gap-2">
                            {options.map((value) => {
                              const available = product.variants.some(
                                (variant) => variant.available && variant.attributes[name] === value,
                              );
                              const selected = selectedVariant?.attributes[name] === value;
                              return (
                                <Pressable
                                  accessibilityRole="button"
                                  accessibilityState={{ selected, disabled: !available }}
                                  disabled={!available}
                                  key={value}
                                  onPress={() => selectVariantAttribute(name, value)}
                                  className="min-h-10 flex-row items-center gap-1 rounded-[10px] border px-4 py-2"
                                  style={{ backgroundColor: selected ? theme.accent : theme.backgroundElement, borderColor: selected ? theme.primary : theme.backgroundSelected, opacity: available ? 1 : 0.45 }}>
                                  <ThemedText
                                    className={selected ? 'font-bold' : 'font-medium'}
                                    style={{ color: selected ? theme.primary : theme.text }}>
                                    {value}
                                  </ThemedText>
                                  {!available ? (
                                    <ThemedText className="text-[10px]" style={{ color: theme.destructive }}>
                                      Out of stock
                                    </ThemedText>
                                  ) : null}
                                </Pressable>
                              );
                            })}
                          </View>
                        </View>
                      );
                    })
                  ) : product.variants.length ? (
                    <View className="gap-2">
                      {product.variants.map((variant) => {
                        const selected = variant.id === selectedVariant?.id;
                        return (
                          <Pressable
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected, disabled: !variant.available }}
                            disabled={!variant.available}
                            key={variant.id}
                            onPress={() => setSelectedVariantId(variant.id)}
                            className="min-h-[62px] flex-row items-center justify-between rounded-[10px] border px-4 py-2"
                            style={{ backgroundColor: selected ? theme.accent : theme.backgroundElement, borderColor: selected ? theme.secondary : theme.backgroundSelected, opacity: variant.available ? 1 : 0.55 }}>
                            <View className="flex-1 gap-1">
                              <ThemedText className="font-bold">
                                {formatVariantAttributes(variant.attributes)} · {variant.sku}
                              </ThemedText>
                              <ThemedText themeColor="textSecondary">
                                {variant.available ? 'Available' : 'Unavailable'}
                              </ThemedText>
                            </View>
                            <ThemedText className="ml-2 font-bold" style={{ color: theme.secondary }}>
                              {formatPrice(variant.effectivePrice)}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : (
                    <ThemedText themeColor="textSecondary">No variant options are currently listed.</ThemedText>
                  )}
                </View>
              ) : null}

              <View
                className="gap-2 rounded-[18px] border p-4"
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                {cartLine ? (
                  <View className="flex-row flex-wrap items-center gap-2">
                    <CartQuantityControl
                      productId={product.id}
                      variantId={cartLine.variantId}
                      quantity={cartLine.quantity}
                      max={cartLine.maxQuantity}
                      label={product.name}
                    />
                    <ThemedText className="text-[13px] font-bold" style={{ color: theme.successText }}>
                      In your basket
                    </ThemedText>
                  </View>
                ) : (
                  <View className="flex-row items-start gap-2">
                    <QuantityStepper
                      value={quantity}
                      onChange={setQuantity}
                      disabled={!canPurchase}
                      label={product.name}
                    />
                    <AddToCartButton
                      disabled={!canPurchase}
                      product={product}
                      quantity={quantity}
                      variantId={selectedVariant?.id}
                    />
                  </View>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View cart"
                  onPress={() => router.push('/cart')}
                  className="min-h-9 self-end justify-center px-2">
                  <ThemedText type="linkPrimary">View cart</ThemedText>
                </Pressable>
              </View>

              {product.description ? (
                <View className="gap-2">
                  <ThemedText className="font-display text-[21px]">About this product</ThemedText>
                  <ThemedText themeColor="textSecondary" className="leading-6">
                    {product.description}
                  </ThemedText>
                </View>
              ) : null}
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
