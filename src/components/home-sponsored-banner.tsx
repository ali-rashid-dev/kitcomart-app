import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';
import type { CatalogHome } from '@/services/catalog';

type SponsoredBanner = CatalogHome['promotionalBanners'][number];

function openBanner(linkUrl: string) {
  const url = new URL(linkUrl, 'https://www.kitcomart.com');
  if (url.pathname === '/products' || url.pathname === '/shop') {
    router.push({
      pathname: '/(tabs)/explore',
      params: {
        ...(url.searchParams.get('category')
          ? { category: url.searchParams.get('category')! }
          : {}),
        ...(url.searchParams.get('search') || url.searchParams.get('q')
          ? { query: url.searchParams.get('search') || url.searchParams.get('q')! }
          : {}),
      },
    });
    return;
  }

  const productPath = url.pathname.match(/^\/products\/([^/]+)$/);
  if (productPath) {
    router.push({ pathname: '/product/[slug]', params: { slug: productPath[1]! } });
    return;
  }
  if (url.pathname === '/cart') {
    router.push('/cart');
    return;
  }
  if (url.pathname === '/orders') {
    router.push('/(tabs)/orders');
    return;
  }
  if (url.pathname === '/profile') {
    router.push('/(tabs)/account');
    return;
  }

  void Linking.openURL(url.toString()).catch((error: unknown) => {
    console.warn('Unable to open the sponsored banner link.', error);
  });
}

export function HomeSponsoredBanner({ banner }: { banner: SponsoredBanner }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole={banner.linkUrl ? 'link' : 'image'}
      accessibilityLabel={`${banner.altText} — sponsored advertisement`}
      disabled={!banner.linkUrl}
      onPress={() => banner.linkUrl && openBanner(banner.linkUrl)}>
      <View
        className="relative aspect-[21/9] overflow-hidden rounded-2xl border"
        style={{ borderColor: theme.border }}>
        <Image
          accessibilityLabel={banner.altText}
          cachePolicy="memory-disk"
          contentFit="cover"
          recyclingKey={banner.id}
          source={{ uri: banner.imageUrl }}
          style={{ width: '100%', height: '100%' }}
          transition={150}
        />
        <View className="absolute bottom-2 right-3 rounded-full bg-text-primary/70 px-2 py-1">
          <Text className="text-[9px] font-semibold uppercase tracking-wider text-on-brand">
            Sponsored
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
