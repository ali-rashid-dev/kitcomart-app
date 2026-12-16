import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronRight, Search } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { HomeHero } from '@/components/home-hero';
import { StoreProductCard } from '@/components/store-product-card';
import { StoreTopBar } from '@/components/store-top-bar';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getHome } from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 600;
  const isTablet = width >= 600 && width < 960;
  const contentPadding = isCompact ? Spacing.three : Spacing.four;
  const contentWidth = Math.min(width, 1120) - contentPadding * 2;
  const productWidth = (contentWidth - 12) / 2;
  const [query, setQuery] = useState('');
  const homeQuery = useQuery({
    queryKey: queryKeys.home,
    queryFn: async ({ signal }) => (await getHome(signal)).data,
    staleTime: 5 * 60 * 1000,
  });
  const home = homeQuery.data;
  const loading = homeQuery.isPending;
  const error = homeQuery.error instanceof Error ? homeQuery.error.message : undefined;
  const isRefreshing = homeQuery.isRefetching && !loading;

  function openSearch() {
    router.push({ pathname: '/(tabs)/explore', params: { query: query.trim() } });
  }

  const products = useMemo(
    () => [...(home?.recentProducts ?? []), ...(home?.moreToExplore ?? [])],
    [home],
  );
  const renderProduct = useCallback(
    ({ item }: { item: (typeof products)[number] }) => (
      <StoreProductCard product={item} width={productWidth} />
    ),
    [productWidth],
  );

  return (
    <View className="flex-1 bg-background">
      <SafeAreaView className="flex-1 bg-background">
        <StoreTopBar />
        <FlatList
          key="home-products-two-columns"
          data={products}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          renderItem={renderProduct}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: '100%',
            maxWidth: 1120,
            alignSelf: 'center',
            paddingHorizontal: contentPadding,
            paddingTop: Spacing.three,
            paddingBottom: 112,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void homeQuery.refetch()}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          ListHeaderComponent={
            <View className="mb-7 gap-6">
              {home?.promotionalBanners[0] ? (
                <View className="overflow-hidden rounded-2xl border border-border">
                  <Image
                    accessibilityLabel={`${home.promotionalBanners[0].altText}, sponsored`}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    source={{ uri: home.promotionalBanners[0].imageUrl }}
                    style={{
                      width: '100%',
                      aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6,
                      backgroundColor: theme.surface,
                    }}
                    transition={180}
                  />
                  <View className="absolute bottom-2 right-2 rounded-full bg-text-primary/70 px-2 py-1">
                    <Text className="text-[9px] font-bold uppercase tracking-wider text-surface">
                      Sponsored
                    </Text>
                  </View>
                </View>
              ) : null}

              <View className="h-12 flex-row items-center gap-2 rounded-xl border border-border bg-card px-3">
                <Search color={theme.textSecondary} size={20} />
                <Input
                  accessibilityLabel="Search groceries and essentials"
                  autoCapitalize="none"
                  className="h-12 flex-1 rounded-xl border-0 bg-transparent px-1 text-sm shadow-none"
                  maxLength={100}
                  onChangeText={setQuery}
                  onSubmitEditing={openSearch}
                  placeholder="Search groceries and essentials"
                  returnKeyType="search"
                  value={query}
                />
                <Button
                  accessibilityLabel="Submit search"
                  className="h-9 w-9 rounded-lg bg-accent"
                  onPress={openSearch}
                  size="icon"
                  variant="ghost">
                  <ArrowRight color={theme.primary} size={18} />
                </Button>
              </View>

              <HomeHero />

              <View className="mt-1">
                <View className="mb-3 flex-row items-center justify-between gap-3">
                  <Text className="font-display text-xl leading-6">Shop by category</Text>
                  <Button
                    accessibilityLabel="See all categories"
                    className="h-9 rounded-full px-3"
                    onPress={() => router.push('/(tabs)/explore')}
                    variant="ghost">
                    <Text className="text-xs font-bold text-primary-text">See all</Text>
                    <ChevronRight color={theme.primary} size={16} />
                  </Button>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="gap-2 pb-1">
                  {home?.categories.map((category) => (
                    <Button
                      accessibilityLabel={`Shop ${category.name}`}
                      className="h-10 rounded-full border-border bg-card px-4"
                      key={category.id}
                      onPress={() =>
                        router.push({
                          pathname: '/(tabs)/explore',
                          params: { category: category.id },
                        })
                      }
                      variant="outline">
                      <Text className="text-xs font-semibold">{category.name}</Text>
                    </Button>
                  ))}
                  {!loading && !home?.categories.length ? (
                    <Button
                      className="h-10 rounded-full border-border bg-card px-4"
                      onPress={() => router.push('/(tabs)/explore')}
                      variant="outline">
                      <Text className="text-xs font-semibold">Browse all products</Text>
                    </Button>
                  ) : null}
                </ScrollView>
              </View>

              {home?.promotionalBanners[1] ? (
                <View className="overflow-hidden rounded-2xl border border-border">
                  <Image
                    accessibilityLabel={`${home.promotionalBanners[1].altText}, sponsored`}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    source={{ uri: home.promotionalBanners[1].imageUrl }}
                    style={{
                      width: '100%',
                      aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6,
                      backgroundColor: theme.surface,
                    }}
                    transition={180}
                  />
                  <View className="absolute bottom-2 right-2 rounded-full bg-text-primary/70 px-2 py-1">
                    <Text className="text-[9px] font-bold uppercase tracking-wider text-surface">
                      Sponsored
                    </Text>
                  </View>
                </View>
              ) : null}

              <View className="mt-1 flex-row items-end justify-between gap-3">
                <View className="flex-1">
                  <Text className="font-display text-[23px] leading-[29px]">Browse products</Text>
                  <Text className="mt-1 text-xs leading-5 text-muted-foreground">
                    Discover groceries and household favorites.
                  </Text>
                </View>
                <View className="mb-1 rounded-full bg-accent px-2.5 py-1">
                  <Text className="text-[10px] font-bold text-accent-foreground">
                    {products.length} {products.length === 1 ? 'item' : 'items'}
                  </Text>
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <View className="flex-row flex-wrap gap-3">
                {[0, 1, 2, 3].map((item) => (
                  <View
                    key={item}
                    className="aspect-[0.72] overflow-hidden rounded-2xl border border-border bg-card"
                    style={{ width: productWidth }}>
                    <View className="aspect-square bg-muted" />
                    <View className="gap-2 p-3">
                      <View className="h-2 w-2/3 rounded-full bg-muted" />
                      <View className="h-3 w-full rounded-full bg-muted" />
                      <View className="h-3 w-4/5 rounded-full bg-muted" />
                      <View className="mt-2 h-8 rounded-xl bg-accent" />
                    </View>
                  </View>
                ))}
              </View>
            ) : error ? (
              <View className="items-center gap-2 rounded-2xl border border-border bg-card p-6">
                <Text className="mt-1 text-center font-display text-lg">
                  The market is taking a moment
                </Text>
                <Text className="text-center text-sm text-muted-foreground">{error}</Text>
                <Button
                  className="mt-2 min-h-11 rounded-xl px-5"
                  onPress={() => void homeQuery.refetch()}>
                  <Text className="font-bold">Try again</Text>
                </Button>
              </View>
            ) : (
              <View className="items-center gap-2 rounded-2xl border border-border bg-card p-6">
                <Text className="font-display text-lg">No products to show yet</Text>
                <Text className="text-center text-sm text-muted-foreground">
                  Please check back soon.
                </Text>
                <Button
                  className="mt-2 min-h-11 rounded-xl px-5"
                  onPress={() => router.push('/(tabs)/explore')}>
                  <Text className="font-bold">Browse all products</Text>
                  <ArrowRight color={theme.primaryForeground} size={17} />
                </Button>
              </View>
            )
          }
          ListFooterComponent={
            home?.promotionalBanners[2] ? (
              <View className="mt-2 overflow-hidden rounded-2xl border border-border">
                <Image
                  accessibilityLabel={`${home.promotionalBanners[2].altText}, sponsored`}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[2].imageUrl }}
                  style={{
                    width: '100%',
                    aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6,
                    backgroundColor: theme.surface,
                  }}
                  transition={180}
                />
                <View className="absolute bottom-2 right-2 rounded-full bg-text-primary/70 px-2 py-1">
                  <Text className="text-[9px] font-bold uppercase tracking-wider text-surface">
                    Sponsored
                  </Text>
                </View>
              </View>
            ) : undefined
          }
        />
      </SafeAreaView>
    </View>
  );
}
