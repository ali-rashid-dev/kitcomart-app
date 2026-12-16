import { Image } from 'expo-image';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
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
          ListHeaderComponent={
            <View className="mb-6 gap-6">
              {home?.promotionalBanners[0] ? (
                <Image
                  accessibilityLabel={home.promotionalBanners[0].altText}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[0].imageUrl }}
                  style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, borderRadius: 18, backgroundColor: '#F2ECE3' }}
                  transition={150}
                />
              ) : null}

              <View
                className="min-h-[52px] flex-row items-center gap-2 rounded-2xl border pl-4"
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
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
                  className="h-11 w-11 items-center justify-center">
                  <MaterialCommunityIcons name="arrow-right" size={19} color={theme.primary} />
                </Pressable>
              </View>

              <HomeHero />

              <View className="flex-row items-end justify-between gap-2">
                <View>
                  <ThemedText className="mt-1 font-display text-[23px] leading-[29px]">Shop groceries</ThemedText>
                </View>
                <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/explore')}>
                  <ThemedText type="linkPrimary">See all  ›</ThemedText>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: isCompact ? 16 : 24, paddingBottom: 4 }}>
                {home?.categories.map((category) => (
                  <Pressable
                    accessibilityRole="button"
                    key={category.id}
                    onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category: category.id } })}
                    className={`items-center gap-1.5 ${isCompact ? 'w-20' : 'w-24'}`}>
                    <View
                      className={`items-center justify-center overflow-hidden rounded-[18px] border ${isCompact ? 'h-16 w-16' : 'h-[72px] w-[72px]'}`}
                      style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                      {category.imageUrl ? (
                        <Image
                          cachePolicy="memory-disk"
                          contentFit="cover"
                          source={{ uri: category.imageUrl }}
                          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
                          transition={150}
                        />
                      ) : (
                        <SymbolView
                          name={{ ios: 'basket', android: 'shopping_bag', web: 'shopping_bag' }}
                          size={26}
                          tintColor={theme.primary}
                        />
                      )}
                    </View>
                    <ThemedText numberOfLines={1} className="text-center text-[11px] font-semibold">{category.name}</ThemedText>
                  </Pressable>
                ))}
                {!loading && !home?.categories.length ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/explore')}
                    className="min-h-16 justify-center rounded-[10px] border px-4"
                    style={{ borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }}>
                    <ThemedText type="linkPrimary">Browse all products</ThemedText>
                  </Pressable>
                ) : null}
              </ScrollView>


              {home?.promotionalBanners[1] ? (
                <Image
                  accessibilityLabel={home.promotionalBanners[1].altText}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[1].imageUrl }}
                  style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, borderRadius: 18, backgroundColor: '#F2ECE3' }}
                  transition={150}
                />
              ) : null}

              <View className="flex-row items-end justify-between gap-2">
                <View>
                  <ThemedText className="mt-1 font-display text-[23px] leading-[29px]">Browse products</ThemedText>
                </View>
                <ThemedText themeColor="textSecondary" className="text-xs">
                  {products.length} {products.length === 1 ? 'product' : 'products'}
                </ThemedText>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator color={theme.primary} className="py-8" />
            ) : error ? (
              <ThemedView type="backgroundElement" className="gap-2 rounded-xl p-6">
                <ThemedText className="font-display text-lg">The market is taking a moment</ThemedText>
                <ThemedText themeColor="textSecondary">{error}</ThemedText>
                <Pressable onPress={() => void homeQuery.refetch()}>
                  <ThemedText type="linkPrimary">Try again</ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <ThemedView type="backgroundElement" className="gap-2 rounded-xl p-6">
                <ThemedText className="font-display text-lg">No products to show yet</ThemedText>
                <ThemedText themeColor="textSecondary">Please check back soon.</ThemedText>
              </ThemedView>
            )
          }
          ListFooterComponent={
            home?.promotionalBanners[2] ? (
              <View className="mt-2">
                <Image
                  accessibilityLabel={home.promotionalBanners[2].altText}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[2].imageUrl }}
                  style={{ width: '100%', aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6, borderRadius: 18, backgroundColor: '#F2ECE3' }}
                  transition={150}
                />
              </View>
            ) : undefined
          }
        />

      </SafeAreaView>
    </ThemedView>
  );
}
