import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddToCartButton } from '@/components/add-to-cart-button';
import { CartQuantityControl } from '@/components/cart-quantity-control';
import { QuantityStepper } from '@/components/quantity-stepper';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { cartStore, useCartState } from '@/services/cart';
import { getProduct, type CatalogProduct } from '@/services/catalog';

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
  const [detailState, setDetailState] = useState<{
    key: string;
    pending: boolean;
    product?: CatalogProduct;
    error?: string;
  }>({ key: '', pending: false });
  const [retry, setRetry] = useState(0);

  const requestKey = `${slug ?? ''}:${retry}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    if (!slug) return;

    getProduct(slug, controller.signal)
      .then((result) => {
        if (active) {
          setSelectedVariantId(
            result.variantsEnabled
              ? result.variants.find((variant) => variant.available)?.id
              : undefined,
          );
          setDetailState({ key: requestKey, pending: false, product: result });
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setDetailState({
            key: requestKey,
            pending: false,
            error: cause instanceof Error ? cause.message : 'Unable to load this product.',
          });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey, slug]);

  const loading = Boolean(slug) && (detailState.key !== requestKey || detailState.pending);
  const product = detailState.key === requestKey ? detailState.product : undefined;
  const error = !slug
    ? 'This product link is invalid.'
    : detailState.key === requestKey
      ? detailState.error
      : undefined;
  const selectedVariant = product?.variantsEnabled
    ? product.variants.find((variant) => variant.id === selectedVariantId)
    : undefined;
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

  useEffect(() => {
    void cartStore.load();
  }, []);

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
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.backButton}>
            <ThemedText style={{ color: theme.secondary, fontWeight: '700' }}>‹  Back to browsing</ThemedText>
          </Pressable>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : error ? (
            <ThemedView type="backgroundElement" style={styles.messageCard}>
              <ThemedText style={styles.messageTitle}>Product details unavailable</ThemedText>
              <ThemedText themeColor="textSecondary">{error}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => setRetry((attempt) => attempt + 1)}
                style={[styles.retryButton, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>Try again</ThemedText>
              </Pressable>
            </ThemedView>
          ) : product ? (
            <>
              <View style={[styles.imageFrame, { backgroundColor: theme.accent }]}>
                {selectedVariant?.imageUrl || product.imageUrl ? (
                  <Image
                    accessibilityLabel={product.name}
                    contentFit="contain"
                    source={{ uri: selectedVariant?.imageUrl ?? product.imageUrl ?? undefined }}
                    style={StyleSheet.absoluteFill}
                    transition={180}
                  />
                ) : (
                  <ThemedText themeColor="textSecondary">Product image unavailable</ThemedText>
                )}
              </View>

              <View style={styles.productInfo}>
                <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>
                  {product.brand?.name ?? product.category?.name ?? 'GROCERY ESSENTIALS'}
                </ThemedText>
                <ThemedText style={styles.title}>{product.name}</ThemedText>
                {product.category ? (
                  <ThemedText themeColor="textSecondary">{product.category.name}</ThemedText>
                ) : null}
                {displayedPrice ? (
                  <View style={styles.priceRow}>
                    <ThemedText style={[styles.price, { color: theme.secondary }]}>
                      {formatPrice(displayedPrice)}
                    </ThemedText>
                    {isOnSale && regularPrice ? (
                      <ThemedText themeColor="textSecondary" style={styles.oldPrice}>
                        {formatPrice(regularPrice)}
                      </ThemedText>
                    ) : null}
                    {isOnSale ? (
                      <ThemedText style={[styles.saleLabel, { color: theme.destructive }]}>SALE</ThemedText>
                    ) : null}
                  </View>
                ) : null}
                <ThemedText
                  style={[
                    styles.availability,
                    { color: availability === 'Unavailable' ? theme.destructive : theme.successText },
                  ]}>
                  {availability}
                </ThemedText>
              </View>

              {product.variantsEnabled ? (
                <View style={styles.variantSection}>
                  <ThemedText style={styles.sectionTitle}>Choose your option</ThemedText>
                  {variantAttributeNames.length ? (
                    variantAttributeNames.map((name) => {
                      const options = [
                        ...new Set(product.variants.map((variant) => variant.attributes[name]).filter(Boolean)),
                      ];
                      return (
                        <View key={name} style={styles.attributeGroup}>
                          <ThemedText style={styles.attributeLabel}>
                            {name.replace(/([A-Z])/g, ' $1')}
                            {selectedVariant?.attributes[name] ? (
                              <ThemedText themeColor="textSecondary">
                                {' · '}{selectedVariant.attributes[name]}
                              </ThemedText>
                            ) : null}
                          </ThemedText>
                          <View style={styles.attributeOptions}>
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
                                  style={[
                                    styles.attributeOption,
                                    {
                                      backgroundColor: selected ? theme.accent : theme.backgroundElement,
                                      borderColor: selected ? theme.primary : theme.backgroundSelected,
                                      opacity: available ? 1 : 0.45,
                                    },
                                  ]}>
                                  <ThemedText
                                    style={{
                                      color: selected ? theme.primary : theme.text,
                                      fontWeight: selected ? '700' : '500',
                                    }}>
                                    {value}
                                  </ThemedText>
                                  {!available ? (
                                    <ThemedText style={{ color: theme.destructive, fontSize: 10 }}>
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
                    <View style={styles.variantList}>
                      {product.variants.map((variant) => {
                        const selected = variant.id === selectedVariantId;
                        return (
                          <Pressable
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected, disabled: !variant.available }}
                            disabled={!variant.available}
                            key={variant.id}
                            onPress={() => setSelectedVariantId(variant.id)}
                            style={[
                              styles.variantOption,
                              {
                                backgroundColor: selected ? theme.accent : theme.backgroundElement,
                                borderColor: selected ? theme.secondary : theme.backgroundSelected,
                                opacity: variant.available ? 1 : 0.55,
                              },
                            ]}>
                            <View style={styles.variantCopy}>
                              <ThemedText style={styles.variantName}>
                                {formatVariantAttributes(variant.attributes)} · {variant.sku}
                              </ThemedText>
                              <ThemedText themeColor="textSecondary">
                                {variant.available ? 'Available' : 'Unavailable'}
                              </ThemedText>
                            </View>
                            <ThemedText style={[styles.variantPrice, { color: theme.secondary }]}>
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
                style={[
                  styles.purchasePanel,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
                ]}>
                {cartLine ? (
                  <View style={styles.inCartActions}>
                    <CartQuantityControl
                      productId={product.id}
                      variantId={cartLine.variantId}
                      quantity={cartLine.quantity}
                      max={cartLine.maxQuantity}
                      label={product.name}
                    />
                    <ThemedText style={[styles.inCartLabel, { color: theme.successText }]}>
                      In your basket
                    </ThemedText>
                  </View>
                ) : (
                  <View style={styles.purchaseActions}>
                    <QuantityStepper
                      value={quantity}
                      onChange={setQuantity}
                      disabled={!canPurchase}
                      label={product.name}
                    />
                    <AddToCartButton
                      disabled={!canPurchase}
                      productId={product.id}
                      productName={product.name}
                      quantity={quantity}
                      variantId={selectedVariant?.id}
                    />
                  </View>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View cart"
                  onPress={() => router.push('/cart')}
                  style={styles.viewCartButton}>
                  <ThemedText type="linkPrimary">View cart</ThemedText>
                </Pressable>
              </View>

              {product.description ? (
                <View style={styles.descriptionSection}>
                  <ThemedText style={styles.sectionTitle}>About this product</ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.description}>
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
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: 112,
    gap: Spacing.four,
  },
  backButton: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  loader: {
    paddingVertical: Spacing.six,
  },
  messageCard: {
    alignItems: 'flex-start',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: 12,
  },
  messageTitle: {
    fontFamily: 'Fraunces',
    fontSize: 20,
  },
  retryButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.two,
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 420,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 12,
  },
  productInfo: {
    gap: Spacing.two,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: 'Fraunces',
    fontSize: 30,
    lineHeight: 37,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    columnGap: Spacing.two,
    marginTop: Spacing.one,
  },
  price: {
    fontFamily: 'Fraunces',
    fontSize: 26,
    fontWeight: '700',
  },
  saleLabel: {
    borderRadius: 8,
    backgroundColor: 'rgba(201,72,58,0.10)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    fontSize: 10,
    fontWeight: '700',
  },
  oldPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  availability: {
    fontSize: 13,
    fontWeight: '700',
  },
  variantSection: {
    gap: Spacing.three,
  },
  purchasePanel: {
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: Spacing.three,
  },
  purchaseActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  inCartActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  inCartLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  viewCartButton: {
    minHeight: 36,
    alignSelf: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  attributeGroup: {
    gap: Spacing.two,
  },
  attributeLabel: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  attributeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  attributeOption: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  sectionTitle: {
    fontFamily: 'Fraunces',
    fontSize: 21,
  },
  variantList: {
    gap: Spacing.two,
  },
  variantOption: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  variantCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  variantName: {
    fontWeight: '700',
  },
  variantPrice: {
    marginLeft: Spacing.two,
    fontWeight: '700',
  },
  descriptionSection: {
    gap: Spacing.two,
  },
  description: {
    lineHeight: 24,
  },
});
