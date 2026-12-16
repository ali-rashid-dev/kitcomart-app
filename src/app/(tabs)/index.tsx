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
  StyleSheet,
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
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <StoreTopBar />
        <FlatList
          key={`home-products-${columns}`}
          data={products}
          keyExtractor={(product) => product.id}
          numColumns={columns}
          columnWrapperStyle={styles.productRow}
          renderItem={renderProduct}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            {
              maxWidth: isCompact ? 800 : 1120,
              paddingHorizontal: contentPadding,
            },
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              {home?.promotionalBanners[0] ? (
                <Image
                  accessibilityLabel={home.promotionalBanners[0].altText}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[0].imageUrl }}
                  style={[
                    styles.promoImage,
                    { aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6 },
                  ]}
                  transition={150}
                />
              ) : null}

              <View
                style={[
                  styles.searchBar,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
                ]}>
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
                  style={[styles.searchInput, { color: theme.text }]}
                  value={query}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Submit search"
                  onPress={openSearch}
                  style={styles.searchAction}>
                  <MaterialCommunityIcons name="arrow-right" size={19} color={theme.primary} />
                </Pressable>
              </View>

              <HomeHero />

              <View style={styles.sectionHeader}>
                <View>
                  <ThemedText style={styles.sectionTitle}>Shop groceries</ThemedText>
                </View>
                <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/explore')}>
                  <ThemedText type="linkPrimary">See all  ›</ThemedText>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[
                  styles.categoryList,
                  !isCompact && styles.categoryListWide,
                ]}>
                {home?.categories.map((category) => (
                  <Pressable
                    accessibilityRole="button"
                    key={category.id}
                    onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category: category.id } })}
                    style={[styles.categoryItem, !isCompact && styles.categoryItemWide]}>
                    <View
                      style={[
                        styles.categoryImageFrame,
                        !isCompact && styles.categoryImageFrameWide,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.backgroundSelected,
                        },
                      ]}>
                      {category.imageUrl ? (
                        <Image
                          cachePolicy="memory-disk"
                          contentFit="cover"
                          source={{ uri: category.imageUrl }}
                          style={StyleSheet.absoluteFill}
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
                    <ThemedText numberOfLines={1} style={styles.categoryName}>{category.name}</ThemedText>
                  </Pressable>
                ))}
                {!loading && !home?.categories.length ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/(tabs)/explore')}
                    style={[styles.categoryFallback, { borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundElement }]}>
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
                  style={[
                    styles.promoImage,
                    { aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6 },
                  ]}
                  transition={150}
                />
              ) : null}

              <View style={styles.sectionHeader}>
                <View>
                  <ThemedText style={styles.sectionTitle}>Browse products</ThemedText>
                </View>
                <ThemedText themeColor="textSecondary" style={styles.productCount}>
                  {products.length} {products.length === 1 ? 'product' : 'products'}
                </ThemedText>
              </View>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator color={theme.primary} style={styles.loader} />
            ) : error ? (
              <ThemedView type="backgroundElement" style={styles.emptyState}>
                <ThemedText style={styles.emptyTitle}>The market is taking a moment</ThemedText>
                <ThemedText themeColor="textSecondary">{error}</ThemedText>
                <Pressable onPress={() => void homeQuery.refetch()}>
                  <ThemedText type="linkPrimary">Try again</ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <ThemedView type="backgroundElement" style={styles.emptyState}>
                <ThemedText style={styles.emptyTitle}>No products to show yet</ThemedText>
                <ThemedText themeColor="textSecondary">Please check back soon.</ThemedText>
              </ThemedView>
            )
          }
          ListFooterComponent={
            home?.promotionalBanners[2] ? (
              <View style={styles.listFooter}>
                <Image
                  accessibilityLabel={home.promotionalBanners[2].altText}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: home.promotionalBanners[2].imageUrl }}
                  style={[
                    styles.promoImage,
                    { aspectRatio: isCompact ? 2.1 : isTablet ? 3 : 3.6 },
                  ]}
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: Spacing.three,
    paddingBottom: 112,
  },
  listHeader: {
    gap: Spacing.four,
    marginBottom: Spacing.four,
  },
  listFooter: {
    marginTop: Spacing.two,
  },
  productRow: {
    justifyContent: 'space-between',
  },
  searchBar: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: Spacing.three,
  },
  searchInput: {
    flex: 1,
    height: 44,
    paddingVertical: 0,
    fontSize: 14,
  },
  searchAction: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoImage: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: '#F2ECE3',
  },
  promoCallout: {
    gap: Spacing.three,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    padding: Spacing.four,
  },
  promoCalloutCopy: {
    gap: Spacing.two,
  },
  promoEyebrow: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 20,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  promoTitle: {
    color: '#FFFFFF',
    fontFamily: 'Fraunces',
    fontSize: 24,
    lineHeight: 30,
  },
  promoDescription: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    lineHeight: 19,
  },
  promoButton: {
    minHeight: 44,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    paddingHorizontal: Spacing.three,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: Spacing.one,
    fontFamily: 'Fraunces',
    fontSize: 23,
    lineHeight: 29,
  },
  productCount: {
    fontSize: 12,
  },
  categoryList: {
    gap: Spacing.three,
    paddingBottom: Spacing.one,
  },
  categoryListWide: {
    gap: Spacing.four,
  },
  categoryItem: {
    width: 80,
    alignItems: 'center',
    gap: 6,
  },
  categoryItemWide: {
    width: 96,
  },
  categoryImageFrame: {
    width: 64,
    height: 64,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 18,
  },
  categoryImageFrameWide: {
    width: 72,
    height: 72,
  },
  categoryName: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  categoryFallback: {
    minHeight: 64,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
  },
  loader: {
    paddingVertical: Spacing.five,
  },
  emptyState: {
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: 12,
  },
  emptyTitle: {
    fontFamily: 'Fraunces',
    fontSize: 18,
  },
});
