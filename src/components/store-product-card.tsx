import { AddToCartButton } from '@/components/add-to-cart-button';
import { CartQuantityControl } from '@/components/cart-quantity-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useCartLine } from '@/services/cart-queries';
import type { CatalogProduct } from '@/services/catalog';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { List } from 'lucide-react-native';
import { memo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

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
  width?: number | `${number}%`;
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
  const isUnavailable =
    product.availability === 'unavailable' ||
    (product.variantsEnabled && availableVariantCount === 0);

  return (
    <Card
      className="mb-3 flex-1 gap-0 overflow-hidden rounded-2xl border-border bg-card p-0"
      style={{ width }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${product.name} details`}
        onPress={() => openProduct(product.slug)}
        className="active:opacity-80">
        <View className="aspect-square items-center justify-center overflow-hidden bg-muted">
          {imageUrl && !imageFailed ? (
            <Image
              accessibilityLabel={product.name}
              cachePolicy="memory-disk"
              contentFit="cover"
              onError={() => imageUrl && setFailedImageUrl(imageUrl)}
              recyclingKey={product.id}
              source={{ uri: imageUrl }}
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                opacity: isUnavailable ? 0.45 : 1,
              }}
              transition={150}
            />
          ) : (
            <Text className="p-2 text-center text-sm text-muted-foreground">
              Grocery essentials
            </Text>
          )}
          {discountPercent > 0 ? (
            <Badge className="absolute left-2 top-2 border-0" variant="destructive">
              <Text className="text-[10px] font-bold">-{discountPercent}%</Text>
            </Badge>
          ) : null}
          {isUnavailable ? (
            <View className="absolute bottom-0 left-0 right-0 items-center bg-text-primary/80 py-1">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-surface">
                Unavailable
              </Text>
            </View>
          ) : null}
        </View>
        <View className="gap-1 px-3 py-3">
          {product.brand || product.category ? (
            <Text
              numberOfLines={1}
              className="text-[10px] font-bold uppercase text-muted-foreground">
              {[product.brand?.name, product.category?.name].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          <Text numberOfLines={2} className="min-h-[42px] font-display text-[15px] leading-[21px]">
            {product.name}
          </Text>
          <View className="flex-row flex-wrap items-baseline gap-x-2">
            {product.variantsEnabled ? (
              <Text className="text-[9px] font-bold uppercase text-muted-foreground">From</Text>
            ) : null}
            <Text className="font-display text-lg font-bold text-primary-text">
              {formatPrice(product.effectivePrice)}
            </Text>
            {isOnSale ? (
              <Text className="text-[11px] text-muted-foreground line-through">
                {formatPrice(product.price)}
              </Text>
            ) : null}
          </View>
          {discountPercent > 0 ? (
            <Text className="text-[10px] font-bold text-alert-text">{discountPercent}% off</Text>
          ) : null}
          <Text
            className={`text-[11px] font-bold ${
              isUnavailable ? 'text-alert-text' : 'text-secondary'
            }`}>
            {isUnavailable ? 'Unavailable' : 'Available'}
          </Text>
          {product.variantsEnabled && product.variants.length > 0 ? (
            <Text className="text-[10px] text-muted-foreground">
              {availableVariantCount} {availableVariantCount === 1 ? 'option' : 'options'} available
            </Text>
          ) : null}
        </View>
      </Pressable>

      <View className="flex-row px-3 pb-3">
        {product.variantsEnabled ? (
          <Button
            accessibilityLabel={`Choose options for ${product.name}`}
            accessibilityState={{ disabled: isUnavailable }}
            className="min-h-11 flex-1 rounded-xl"
            disabled={isUnavailable}
            onPress={() => openProduct(product.slug)}
            variant="outline">
            <List color={theme.primary} size={17} />
            <Text numberOfLines={1} className="text-xs font-bold">
              Options
            </Text>
          </Button>
        ) : cartLine && !isUnavailable ? (
          <CartQuantityControl
            productId={product.id}
            quantity={cartLine.quantity}
            max={cartLine.maxQuantity}
            label={product.name}
          />
        ) : (
          <AddToCartButton disabled={isUnavailable} product={product} />
        )}
      </View>
    </Card>
  );
});
