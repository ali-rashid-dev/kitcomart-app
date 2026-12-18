import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronRight, Search, ShoppingBag } from 'lucide-react-native';
import { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeFooter } from '@/components/home-footer';
import { HomeHero } from '@/components/home-hero';
import { HomeOrderWidgets } from '@/components/home-order-widgets';
import { HomeSponsoredBanner } from '@/components/home-sponsored-banner';
import { StoreProductCard } from '@/components/store-product-card';
import { StoreTopBar } from '@/components/store-top-bar';
import { Text } from '@/components/ui/text';
import { useAuth } from '@/features/auth/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { customerApi } from '@/lib/api';
import { Spacing } from '@/constants/theme';
import { getHome, getProducts, type CatalogProduct } from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

function CategorySkeleton() {
  return (
    <View className="flex-row gap-3">
      {[0, 1, 2, 3].map((item) => (
        <View key={item} className="w-20 items-center gap-1.5">
          <View className="h-16 w-16 rounded-2xl bg-muted" />
          <View className="h-2 w-14 rounded-full bg-muted" />
        </View>
      ))}
    </View>
  );
}

function ProductGridSkeleton() {
  return (
    <View className="gap-3">
      {[0, 1, 2].map((row) => (
        <View key={row} className="flex-row gap-3">
          {[0, 1].map((column) => (
            <View key={column} className="flex-1 overflow-hidden rounded-xl border border-border bg-card">
              <View className="aspect-square bg-muted" />
              <View className="gap-2 p-3">
                <View className="h-2 w-2/3 rounded-full bg-muted" />
                <View className="h-3 w-full rounded-full bg-muted" />
                <View className="h-3 w-4/5 rounded-full bg-muted" />
                <View className="mt-2 h-11 rounded-xl bg-accent" />
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function HomeError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const theme = useTheme();
  return (
    <View
      className="items-center gap-2 rounded-xl border px-4 py-6"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
      <Text accessibilityRole="alert" className="text-center text-sm font-semibold">
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        className="min-h-11 flex-row items-center justify-center gap-1 px-3"
        onPress={onRetry}>
        <Text className="text-sm font-bold text-primary">Try again</Text>
        <ArrowRight color={theme.primary} size={16} />
      </Pressable>
    </View>
  );
}

function CategorySection({
  categories,
  loading,
  error,
  onRetry,
}: {
  categories?: {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
  }[];
  loading: boolean;
  error?: string;
  onRetry: () => void;
}) {
  const theme = useTheme();
  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-base font-bold">Shop Groceries &amp; Essentials</Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 flex-row items-center gap-0.5 px-1"
          onPress={() => router.push('/(tabs)/explore')}>
          <Text className="text-xs font-semibold text-primary">See All</Text>
          <ChevronRight color={theme.primary} size={14} />
        </Pressable>
      </View>

      {loading ? (
        <CategorySkeleton />
      ) : categories?.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -Spacing.three }}
          contentContainerStyle={{ gap: 12, paddingHorizontal: Spacing.three }}>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={`Shop ${category.name}`}
              className="w-20 shrink-0 items-center gap-1.5"
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/explore',
                  params: { category: category.slug },
                })
              }>
              <View
                className="h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                {category.imageUrl ? (
                  <Image
                    accessibilityLabel={category.name}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    recyclingKey={category.id}
                    source={{ uri: category.imageUrl }}
                    style={{ width: '100%', height: '100%', borderRadius: 12 }}
                    transition={150}
                  />
                ) : (
                  <ShoppingBag color={theme.primaryText} size={27} />
                )}
              </View>
              <Text numberOfLines={1} className="w-full text-center text-[11px] font-semibold">
                {category.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View className="gap-2 rounded-xl border border-border bg-card p-4">
          <Text className="text-sm text-muted-foreground">
            {error
              ? 'Categories are temporarily unavailable.'
              : 'Categories are not available right now. You can still browse all products.'}
          </Text>
          {error ? (
            <Pressable accessibilityRole="button" className="min-h-11 justify-center" onPress={onRetry}>
              <Text className="text-sm font-semibold text-primary">Try again</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </View>
  );
}

function ProductGridEmpty({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error?: string;
  onRetry: () => void;
}) {
  const theme = useTheme();
  if (loading) return <ProductGridSkeleton />;
  if (error) {
    return (
      <View className="items-center gap-2 rounded-xl border border-border bg-card px-4 py-10">
        <Text className="text-center font-semibold">Products are temporarily unavailable</Text>
        <Text accessibilityRole="alert" className="mt-1 text-center text-sm text-muted-foreground">
          {error}
        </Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center px-3"
          onPress={onRetry}>
          <Text className="text-sm font-semibold text-primary">Please try again shortly</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center px-3"
          onPress={() => router.push('/(tabs)/explore')}>
          <Text className="text-sm font-semibold text-primary">Browse all products</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <View className="items-center gap-2 rounded-xl border border-border bg-card px-4 py-10">
      <ShoppingBag color={theme.textSecondary} size={30} />
      <Text className="mt-1 font-semibold">No products to show yet</Text>
      <Text className="text-center text-sm text-muted-foreground">Please check back soon.</Text>
    </View>
  );
}

export function StorefrontHomeScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const accountId = user?.id ?? null;
  const homeQuery = useQuery({
    queryKey: queryKeys.home,
    queryFn: async ({ signal }) => (await getHome(signal)).data,
  });
  const productsQuery = useQuery({
    queryKey: queryKeys.products({ limit: 30, page: 1 }),
    queryFn: async ({ signal }) => (await getProducts(30, 1, {}, signal)).data,
  });
  const ordersQuery = useQuery({
    queryKey: queryKeys.orders(accountId),
    queryFn: async ({ signal }) => (await customerApi.orders(signal)).data,
    enabled: Boolean(accountId),
  });
  const products = productsQuery.data;
  const banners = homeQuery.data?.promotionalBanners.slice(0, 3);

  const openShopSearch = useCallback(() => {
    router.push({ pathname: '/(tabs)/explore', params: { focus: 'search' } });
  }, []);

  const refresh = useCallback(() => {
    void Promise.all([
      homeQuery.refetch(),
      productsQuery.refetch(),
      ...(accountId ? [ordersQuery.refetch()] : []),
    ]);
  }, [accountId, homeQuery, ordersQuery, productsQuery]);

  const header = (
    <View className="gap-5">
      {banners?.[0] ? <HomeSponsoredBanner banner={banners[0]} /> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search groceries, brands"
        className="min-h-12 flex-row items-center gap-3 rounded-xl border px-3.5"
        onPress={openShopSearch}
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
        <Search color={theme.textSecondary} size={17} />
        <Text className="flex-1 text-sm text-muted-foreground">Search groceries, brands…</Text>
      </Pressable>

      <HomeHero />

      <HomeOrderWidgets
        orders={ordersQuery.data}
        accountId={accountId}
        loading={ordersQuery.isPending}
        error={ordersQuery.isError ? ordersQuery.error.message : undefined}
        onRetry={() => void ordersQuery.refetch()}
      />

      {homeQuery.isError ? (
        <HomeError
          message="Some home sections are temporarily unavailable."
          onRetry={() => void homeQuery.refetch()}
        />
      ) : null}

      <CategorySection
        categories={homeQuery.data?.categories}
        loading={homeQuery.isPending}
        error={homeQuery.isError ? homeQuery.error.message : undefined}
        onRetry={() => void homeQuery.refetch()}
      />

      {banners?.[1] ? <HomeSponsoredBanner banner={banners[1]} /> : null}

      <View className="mb-3 flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-1.5">
          <ShoppingBag color={theme.primary} size={16} />
          <Text className="text-base font-bold">Browse products</Text>
        </View>
        <Text className="text-xs text-muted-foreground">
          {products?.length ?? 0} {products?.length === 1 ? 'product' : 'products'}
        </Text>
      </View>
    </View>
  );

  const footer = (
    <View className="gap-5 pt-2">
      {banners?.[2] ? <HomeSponsoredBanner banner={banners[2]} /> : null}
      <HomeFooter />
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <SafeAreaView className="flex-1 bg-background" edges={['top']}>
        <StoreTopBar />
        <FlatList<CatalogProduct>
          data={products ?? []}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{
            width: '100%',
            maxWidth: 800,
            alignSelf: 'center',
            paddingHorizontal: Spacing.three,
            paddingTop: Spacing.three,
            paddingBottom: 100,
          }}
          ListHeaderComponent={header}
          ListFooterComponent={footer}
          ListEmptyComponent={
            <ProductGridEmpty
              loading={productsQuery.isPending}
              error={productsQuery.isError ? productsQuery.error.message : undefined}
              onRetry={() => void productsQuery.refetch()}
            />
          }
          renderItem={({ item }) => <StoreProductCard product={item} width="48%" />}
          refreshControl={
            <RefreshControl
              refreshing={
                homeQuery.isRefetching ||
                productsQuery.isRefetching ||
                (accountId ? ordersQuery.isRefetching : false)
              }
              onRefresh={refresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </View>
  );
}
