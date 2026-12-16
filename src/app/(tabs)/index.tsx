import { Image } from 'expo-image';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { HomeHero } from '@/components/home-hero';
import { StoreTopBar } from '@/components/store-top-bar';
import { StoreProductCard } from '@/components/store-product-card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getHome } from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 600;
  const isTablet = width >= 600 && width < 960;
  const columns = isCompact ? 2 : isTablet ? 3 : 4;
  const productWidth = isCompact ? '48%' : isTablet ? '31.3%' : '23.5%';
  const contentPadding = isCompact ? Spacing.three : isTablet ? Spacing.four : Spacing.five;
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
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <StoreTopBar />
        <FlatList
          key={`home-products-${columns}`}
          data={products}
          keyExtractor={(product) => product.id}
          numColumns={columns}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={renderProduct}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: '100%',
            maxWidth: isCompact ? 800 : 1120,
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
                <View className="overflow-hidden rounded-2xl border" style={{ borderColor: theme.backgroundSelected }}>
                  <Image
                    accessibilityLabel={`${home.promotionalBanners[0].altText}, sponsored`}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    source={{ uri: home.promotionalBanners[0].imageUrl }}
                    style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, backgroundColor: theme.accent }}
                    transition={180}
                  />
                  <View className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2 py-1">
                    <ThemedText className="text-[9px] font-bold uppercase tracking-wider text-white">Sponsored</ThemedText>
                  </View>
                </View>
              ) : null}

              <View
                className="min-h-[52px] flex-row items-center gap-2 rounded-2xl border pl-4"
                style={{
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                  shadowColor: '#322D27',
                  shadowOpacity: 0.06,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 2,
                }}>
                <MaterialCommunityIcons name="magnify" size={20} color={theme.textSecondary} />
                <TextInput
                  accessibilityLabel="Search groceries and essentials"
                  autoCapitalize="none"
                  maxLength={100}
                  onChangeText={setQuery}
                  onSubmitEditing={openSearch}
                  placeholder="Search groceries and essentials"
                  placeholderTextColor={theme.textSecondary}
                  returnKeyType="search"
                  className="h-11 flex-1 py-0 text-sm"
                  style={{ color: theme.text }}
                  value={query}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Submit search"
                  onPress={openSearch}
                  className="mr-1 h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.accent }}>
                  <MaterialCommunityIcons name="arrow-right" size={19} color={theme.secondary} />
                </Pressable>
              </View>

              <HomeHero />

              <View className="mt-1">
                <View className="mb-3 flex-row items-center justify-between gap-3">
                  <View className="flex-1 flex-row items-center gap-2">
                    <View className="h-8 w-8 items-center justify-center rounded-xl" style={{ backgroundColor: theme.accent }}>
                      <MaterialCommunityIcons name="shopping-outline" size={17} color={theme.primary} />
                    </View>
                    <View className="flex-1">
                      <ThemedText className="font-display text-xl leading-6">Shop by category</ThemedText>
                      <ThemedText themeColor="textSecondary" className="mt-0.5 text-xs">
                        Find your everyday essentials
                      </ThemedText>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="See all categories"
                    onPress={() => router.push('/(tabs)/explore')}
                    className="min-h-9 flex-row items-center gap-1 rounded-full border px-3"
                    style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                    <ThemedText className="text-xs font-bold" style={{ color: theme.primary }}>See all</ThemedText>
                    <MaterialCommunityIcons name="chevron-right" size={16} color={theme.primary} />
                  </Pressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>
                  {home?.categories.map((category) => (
                    <Pressable
                      accessibilityRole="button"
                      key={category.id}
                      onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category: category.id } })}
                      className="w-[76px] items-center gap-2">
                      <View
                        className="h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-2xl border"
                        style={{
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.backgroundSelected,
                          shadowColor: '#322D27',
                          shadowOpacity: 0.05,
                          shadowRadius: 6,
                          shadowOffset: { width: 0, height: 2 },
                          elevation: 1,
                        }}>
                        {category.imageUrl ? (
                          <Image
                            accessibilityLabel={category.name}
                            cachePolicy="memory-disk"
                            contentFit="cover"
                            source={{ uri: category.imageUrl }}
                            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
                            transition={180}
                          />
                        ) : (
                          <SymbolView
                            name={{ ios: 'basket', android: 'shopping_bag', web: 'shopping_bag' }}
                            size={26}
                            tintColor={theme.primary}
                          />
                        )}
                      </View>
                      <ThemedText numberOfLines={1} className="w-full text-center text-[11px] font-semibold">
                        {category.name}
                      </ThemedText>
                    </Pressable>
                  ))}
                  {!loading && !home?.categories.length ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push('/(tabs)/explore')}
                      className="min-h-[68px] justify-center rounded-2xl border px-4"
                      style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                      <ThemedText type="linkPrimary">Browse all products</ThemedText>
                    </Pressable>
                  ) : null}
                </ScrollView>
              </View>

              {home?.promotionalBanners[1] ? (
                <View className="overflow-hidden rounded-2xl border" style={{ borderColor: theme.backgroundSelected }}>
                  <Image
                    accessibilityLabel={`${home.promotionalBanners[1].altText}, sponsored`}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    source={{ uri: home.promotionalBanners[1].imageUrl }}
                    style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, backgroundColor: theme.accent }}
                    transition={180}
                  />
                  <View className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2 py-1">
                    <ThemedText className="text-[9px] font-bold uppercase tracking-wider text-white">Sponsored</ThemedText>
                  </View>
                </View>
              ) : null}

              <View className="mt-1 flex-row items-end justify-between gap-3">
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <MaterialCommunityIcons name="basket-outline" size={20} color={theme.primary} />
                    <ThemedText className="font-display text-[23px] leading-[29px]">Browse products</ThemedText>
                  </View>
                  <ThemedText themeColor="textSecondary" className="mt-1 text-xs leading-5">
                    Discover groceries and household favorites.
                  </ThemedText>
                </View>
                <View className="mb-1 rounded-full px-2.5 py-1" style={{ backgroundColor: theme.accent }}>
                  <ThemedText className="text-[10px] font-bold" style={{ color: theme.secondary }}>
                    {products.length} {products.length === 1 ? 'item' : 'items'}
                  </ThemedText>
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <View className="flex-row flex-wrap justify-between">
                {[0, 1, 2, 3].map((item) => (
                  <View
                    key={item}
                    className="mb-4 aspect-[0.72] overflow-hidden rounded-[18px] border"
                    style={{
                      width: productWidth,
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    }}>
                    <View className="aspect-square" style={{ backgroundColor: theme.accent }} />
                    <View className="gap-2 p-3">
                      <View className="h-2 w-2/3 rounded-full" style={{ backgroundColor: theme.backgroundSelected }} />
                      <View className="h-3 w-full rounded-full" style={{ backgroundColor: theme.backgroundSelected }} />
                      <View className="h-3 w-4/5 rounded-full" style={{ backgroundColor: theme.backgroundSelected }} />
                      <View className="mt-2 h-8 rounded-xl" style={{ backgroundColor: theme.accent }} />
                    </View>
                  </View>
                ))}
              </View>
            ) : error ? (
              <ThemedView
                type="backgroundElement"
                className="items-center gap-2 rounded-2xl border p-6"
                style={{ borderColor: theme.backgroundSelected }}>
                <View className="h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: theme.accent }}>
                  <MaterialCommunityIcons name="wifi-alert" size={24} color={theme.primary} />
                </View>
                <ThemedText className="mt-1 text-center font-display text-lg">
                  The market is taking a moment
                </ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center text-sm">{error}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void homeQuery.refetch()}
                  className="mt-2 min-h-11 flex-row items-center gap-2 rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <MaterialCommunityIcons name="refresh" size={17} color={theme.primaryForeground} />
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Try again</ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <ThemedView
                type="backgroundElement"
                className="items-center gap-2 rounded-2xl border p-6"
                style={{ borderColor: theme.backgroundSelected }}>
                <View className="h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: theme.accent }}>
                  <MaterialCommunityIcons name="basket-outline" size={24} color={theme.primary} />
                </View>
                <ThemedText className="font-display text-lg">No products to show yet</ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center text-sm">Please check back soon.</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/(tabs)/explore')}
                  className="mt-2 min-h-11 flex-row items-center gap-2 rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                    Browse all products
                  </ThemedText>
                  <MaterialCommunityIcons name="arrow-right" size={17} color={theme.primaryForeground} />
                </Pressable>
              </ThemedView>
            )
          }
          ListFooterComponent={
            home?.promotionalBanners[2] ? (
              <View className="mt-2 overflow-hidden rounded-2xl border" style={{ borderColor: theme.backgroundSelected }}>
                <Image
                  accessibilityLabel={`${home.promotionalBanners[2].altText}, sponsored`}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[2].imageUrl }}
                  style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, backgroundColor: theme.accent }}
                  transition={180}
                />
                <View className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2 py-1">
                  <ThemedText className="text-[9px] font-bold uppercase tracking-wider text-white">Sponsored</ThemedText>
                </View>
              </View>
            ) : undefined
          }
        />

      </SafeAreaView>
    </ThemedView>
  );
}
