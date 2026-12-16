import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StoreProductCard } from '@/components/store-product-card';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  getCategories,
  getProducts,
  type CatalogProductSort,
} from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

const PAGE_SIZE = 20;
const SORT_OPTIONS: { label: string; value: CatalogProductSort }[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Name', value: 'name_asc' },
  { label: 'Price: low to high', value: 'price_asc' },
  { label: 'Price: high to low', value: 'price_desc' },
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ category?: string | string[]; query?: string | string[] }>();
  const initialCategory = typeof params.category === 'string' ? params.category : '';
  const initialQuery = typeof params.query === 'string' ? params.query : '';
  return (
    <ExploreContent
      key={`${initialCategory}:${initialQuery}`}
      initialCategory={initialCategory}
      initialQuery={initialQuery}
    />
  );
}

function ExploreContent({ initialCategory, initialQuery }: { initialCategory: string; initialQuery: string }) {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [appliedMinimumPrice, setAppliedMinimumPrice] = useState('');
  const [appliedMaximumPrice, setAppliedMaximumPrice] = useState('');
  const [priceError, setPriceError] = useState<string>();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sort, setSort] = useState<CatalogProductSort>('newest');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const filters = useMemo(() => ({
    search: debouncedQuery || undefined,
    category: selectedCategory || undefined,
    minPrice: appliedMinimumPrice || undefined,
    maxPrice: appliedMaximumPrice || undefined,
    sort,
  }), [
    appliedMaximumPrice,
    appliedMinimumPrice,
    debouncedQuery,
    selectedCategory,
    sort,
  ]);
  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: async ({ signal }) => (await getCategories(signal)).data,
    staleTime: 30 * 60 * 1000,
  });
  const productsQuery = useInfiniteQuery({
    queryKey: queryKeys.products(filters),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => getProducts(PAGE_SIZE, pageParam, filters, signal),
    getNextPageParam: (lastPage, pages) => {
      const pagination = lastPage.meta?.pagination;
      if (pagination) return pagination.hasNextPage ? pagination.page + 1 : undefined;
      return lastPage.data.length === PAGE_SIZE ? pages.length + 1 : undefined;
    },
    staleTime: 60 * 1000,
  });
  const categories = categoriesQuery.data ?? [];
  const visibleProducts = productsQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const loading = productsQuery.isPending;
  const loadingMore = productsQuery.isFetchingNextPage;
  const error = productsQuery.error instanceof Error ? productsQuery.error.message : undefined;
  const categoryError =
    categoriesQuery.error instanceof Error ? categoriesQuery.error.message : undefined;
  const canLoadMore = productsQuery.hasNextPage;

  function refreshCatalog() {
    void queryClient.resetQueries({ queryKey: queryKeys.products(filters), exact: true });
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories, exact: true });
  }

  function loadMore() {
    if (canLoadMore && !loadingMore) void productsQuery.fetchNextPage();
  }

  function applyPriceRange() {
    const minValue = minimumPrice.trim();
    const maxValue = maximumPrice.trim();
    const pricePattern = /^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/;
    if (
      (minValue && !pricePattern.test(minValue)) ||
      (maxValue && !pricePattern.test(maxValue)) ||
      Number(minValue || 0) > 10_000_000 ||
      Number(maxValue || 0) > 10_000_000
    ) {
      setPriceError('Enter a valid price with up to two decimal places.');
      return;
    }
    if (minValue && maxValue && Number(minValue) > Number(maxValue)) {
      setPriceError('Maximum price must be greater than or equal to minimum price.');
      return;
    }

    setPriceError(undefined);
    setAppliedMinimumPrice(minValue);
    setAppliedMaximumPrice(maxValue);
  }

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <FlatList
          data={visibleProducts}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={({ item }) => <StoreProductCard product={item} />}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          contentContainerStyle={{
            maxWidth: MaxContentWidth,
            width: '100%',
            alignSelf: 'center',
            paddingHorizontal: Spacing.four,
            paddingTop: Spacing.five,
            paddingBottom: 112,
          }}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              onRefresh={refreshCatalog}
              refreshing={productsQuery.isRefetching && !productsQuery.isFetchingNextPage}
              tintColor={theme.primary}
            />
          }
          ListHeaderComponent={
            <View className="mb-6 gap-6">
              <View className="gap-2">
                <ThemedText className="text-[10px] font-bold" style={{ color: theme.primary }}>KITCOMART MARKET</ThemedText>
                <ThemedText className="font-display text-[34px] leading-[41px]">Find your essentials</ThemedText>
                <ThemedText themeColor="textSecondary">Everyday groceries and household favorites.</ThemedText>
              </View>

              <TextInput
                accessibilityLabel="Search products"
                autoCapitalize="none"
                maxLength={100}
                onChangeText={setQuery}
                placeholder="Search products"
                placeholderTextColor={theme.textSecondary}
                returnKeyType="search"
                className="min-h-[50px] rounded-2xl border px-4 font-sans text-sm"
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected, color: theme.text }}
                value={query}
              />

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: !selectedCategory }}
                  onPress={() => setSelectedCategory('')}
                  className="min-h-[38px] justify-center rounded-full px-4"
                  style={{ backgroundColor: selectedCategory ? theme.backgroundElement : theme.secondary }}>
                  <ThemedText style={{ color: selectedCategory ? theme.text : theme.secondaryForeground }}>All</ThemedText>
                </Pressable>
                {categories.map((category) => {
                  const selected = selectedCategory === category.id;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={category.id}
                      onPress={() => setSelectedCategory(selected ? '' : category.id)}
                      className="min-h-[38px] justify-center rounded-full px-4"
                      style={{ backgroundColor: selected ? theme.secondary : theme.backgroundElement }}>
                      <ThemedText style={{ color: selected ? theme.secondaryForeground : theme.text }}>
                        {category.name}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {categoryError ? (
                <ThemedText themeColor="textSecondary">Categories could not be loaded: {categoryError}</ThemedText>
              ) : null}

              <View className="flex-row gap-2">
                <TextInput
                  accessibilityLabel="Minimum price"
                  keyboardType="decimal-pad"
                  onChangeText={setMinimumPrice}
                  placeholder="Min price"
                  placeholderTextColor={theme.textSecondary}
                  value={minimumPrice}
                  className="min-h-11 flex-1 rounded-[10px] border px-2 font-sans text-[13px]"
                  style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected, color: theme.text }}
                />
                <TextInput
                  accessibilityLabel="Maximum price"
                  keyboardType="decimal-pad"
                  onChangeText={setMaximumPrice}
                  placeholder="Max price"
                  placeholderTextColor={theme.textSecondary}
                  value={maximumPrice}
                  className="min-h-11 flex-1 rounded-[10px] border px-2 font-sans text-[13px]"
                  style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected, color: theme.text }}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={applyPriceRange}
                  className="min-h-11 justify-center rounded-[10px] px-4"
                  style={{ backgroundColor: theme.secondary }}>
                  <ThemedText className="font-bold" style={{ color: theme.secondaryForeground }}>Apply</ThemedText>
                </Pressable>
              </View>
              {priceError ? (
                <ThemedText accessibilityRole="alert" style={{ color: theme.destructive }}>
                  {priceError}
                </ThemedText>
              ) : null}

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
                {SORT_OPTIONS.map((option) => {
                  const selected = sort === option.value;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={option.value}
                      onPress={() => setSort(option.value)}
                      className="min-h-[38px] justify-center rounded-full border px-4"
                      style={{ borderColor: selected ? theme.secondary : theme.backgroundSelected }}>
                      <ThemedText style={{ color: selected ? theme.secondary : theme.text }}>
                        {option.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator color={theme.primary} className="py-16" />
            ) : error ? (
              <ThemedView type="backgroundElement" className="gap-2 rounded-xl p-6">
                <ThemedText className="font-display text-lg">Products are unavailable</ThemedText>
                <ThemedText themeColor="textSecondary">{error}</ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void productsQuery.refetch()}
                  className="min-h-11 self-start justify-center rounded-[10px] px-4"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>
                    Try again
                  </ThemedText>
                </Pressable>
              </ThemedView>
            ) : (
              <ThemedView type="backgroundElement" className="gap-2 rounded-xl p-6">
                <ThemedText className="font-display text-lg">No matches found</ThemedText>
                <ThemedText themeColor="textSecondary">Try another search or choose a different aisle.</ThemedText>
              </ThemedView>
            )
          }
          ListFooterComponent={
            <View className="mt-2 gap-4">
              {error && visibleProducts.length ? (
                <View className="gap-2">
                  <ThemedText accessibilityRole="alert" style={{ color: theme.destructive }}>
                    {error}
                  </ThemedText>
                  <Pressable accessibilityRole="button" onPress={() => void productsQuery.refetch()}>
                    <ThemedText type="linkPrimary">Reload products</ThemedText>
                  </Pressable>
                </View>
              ) : null}
              {canLoadMore ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={loadingMore}
                  onPress={loadMore}
                  className="mt-2 min-h-[46px] items-center justify-center rounded-[10px] border"
                  style={{ borderColor: theme.backgroundSelected }}>
                  {loadingMore ? (
                    <ActivityIndicator color={theme.primary} />
                  ) : (
                    <ThemedText className="font-bold" style={{ color: theme.secondary }}>Load more</ThemedText>
                  )}
                </Pressable>
              ) : null}
            </View>
          }
        />
      </SafeAreaView>
    </ThemedView>
  );
}
