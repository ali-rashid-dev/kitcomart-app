import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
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
  type CatalogCategory,
  type CatalogProduct,
  type CatalogProductPagination,
  type CatalogProductSort,
} from '@/services/catalog';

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
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [lastSuccessfulPage, setLastSuccessfulPage] = useState<{
    filterKey: string;
    page: number;
    length: number;
    pagination?: CatalogProductPagination;
  }>();
  const [productFilterKey, setProductFilterKey] = useState('');
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [appliedMinimumPrice, setAppliedMinimumPrice] = useState('');
  const [appliedMaximumPrice, setAppliedMaximumPrice] = useState('');
  const [priceError, setPriceError] = useState<string>();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sort, setSort] = useState<CatalogProductSort>('newest');
  const [page, setPage] = useState(1);
  const [requestRetry, setRequestRetry] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [completedRefreshKey, setCompletedRefreshKey] = useState(0);
  const [requestStatus, setRequestStatus] = useState<{
    key: string;
    pending: boolean;
    error?: string;
  }>({ key: '', pending: false });
  const [categoryError, setCategoryError] = useState<string>();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    getCategories()
      .then(({ data }) => {
        if (active) {
          setCategories(data);
          setCategoryError(undefined);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setCategoryError(cause instanceof Error ? cause.message : 'Unable to load categories.');
        }
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const filterKey = JSON.stringify([
    debouncedQuery,
    selectedCategory,
    appliedMinimumPrice,
    appliedMaximumPrice,
    sort,
    refreshKey,
  ]);
  const requestKey = `${filterKey}:${page}:${requestRetry}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getProducts(
      PAGE_SIZE,
      page,
      {
        search: debouncedQuery || undefined,
        category: selectedCategory || undefined,
        minPrice: appliedMinimumPrice || undefined,
        maxPrice: appliedMaximumPrice || undefined,
        sort,
      },
      controller.signal,
    )
      .then((result) => {
        if (!active) return;
        setProducts((current) => page === 1 ? result.data : [...current, ...result.data]);
        if (page === 1) {
          setProductFilterKey(filterKey);
          setCompletedRefreshKey(refreshKey);
        }
        setLastSuccessfulPage({
          filterKey,
          page,
          length: result.data.length,
          pagination: result.meta?.pagination,
        });
        setRequestStatus({ key: requestKey, pending: false });
      })
      .catch((cause: unknown) => {
        if (active) {
          if (page === 1) setCompletedRefreshKey(refreshKey);
          setRequestStatus({
            key: requestKey,
            pending: false,
            error: cause instanceof Error ? cause.message : 'Unable to load products.',
          });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    appliedMaximumPrice,
    appliedMinimumPrice,
    debouncedQuery,
    filterKey,
    page,
    refreshKey,
    requestKey,
    selectedCategory,
    sort,
  ]);

  const visibleProducts = productFilterKey === filterKey ? products : [];
  const pending = requestStatus.key !== requestKey || requestStatus.pending;
  const loading = page === 1 && pending;
  const loadingMore = page > 1 && pending;
  const error = requestStatus.key === requestKey ? requestStatus.error : undefined;
  const successfulPageForCurrentFilters =
    lastSuccessfulPage?.filterKey === filterKey ? lastSuccessfulPage : undefined;
  const canLoadMore =
    successfulPageForCurrentFilters?.pagination?.hasNextPage ??
    successfulPageForCurrentFilters?.length === PAGE_SIZE;

  function refreshCatalog() {
    setPage(1);
    setRefreshKey((key) => key + 1);
  }

  function selectCategory(categoryId: string) {
    setSelectedCategory(categoryId);
    setPage(1);
  }

  function loadMore() {
    if (!successfulPageForCurrentFilters || loadingMore) return;
    const nextPage = successfulPageForCurrentFilters.page + 1;
    if (nextPage === page) {
      setRequestRetry((attempt) => attempt + 1);
    } else {
      setPage(nextPage);
    }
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
    setPage(1);
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              onRefresh={refreshCatalog}
              refreshing={refreshKey !== completedRefreshKey}
              tintColor={theme.primary}
            />
          }>
          <View style={styles.heading}>
            <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>KITCOMART MARKET</ThemedText>
            <ThemedText style={styles.title}>Find your essentials</ThemedText>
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
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
            value={query}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: !selectedCategory }}
              onPress={() => selectCategory('')}
              style={[
                styles.categoryChip,
                { backgroundColor: selectedCategory ? theme.backgroundElement : theme.secondary },
              ]}>
              <ThemedText style={{ color: selectedCategory ? theme.text : theme.secondaryForeground }}>All</ThemedText>
            </Pressable>
            {categories.map((category) => {
              const selected = selectedCategory === category.id;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={category.id}
                  onPress={() => selectCategory(selected ? '' : category.id)}
                  style={[
                    styles.categoryChip,
                    { backgroundColor: selected ? theme.secondary : theme.backgroundElement },
                  ]}>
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

          <View style={styles.priceFilter}>
            <TextInput
              accessibilityLabel="Minimum price"
              keyboardType="decimal-pad"
              onChangeText={setMinimumPrice}
              placeholder="Min price"
              placeholderTextColor={theme.textSecondary}
              value={minimumPrice}
              style={[
                styles.priceInput,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                  color: theme.text,
                },
              ]}
            />
            <TextInput
              accessibilityLabel="Maximum price"
              keyboardType="decimal-pad"
              onChangeText={setMaximumPrice}
              placeholder="Max price"
              placeholderTextColor={theme.textSecondary}
              value={maximumPrice}
              style={[
                styles.priceInput,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                  color: theme.text,
                },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              onPress={applyPriceRange}
              style={[styles.applyPriceButton, { backgroundColor: theme.secondary }]}>
              <ThemedText style={{ color: theme.secondaryForeground, fontWeight: '700' }}>Apply</ThemedText>
            </Pressable>
          </View>
          {priceError ? (
            <ThemedText accessibilityRole="alert" style={{ color: theme.destructive }}>
              {priceError}
            </ThemedText>
          ) : null}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {SORT_OPTIONS.map((option) => {
              const selected = sort === option.value;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={option.value}
                  onPress={() => {
                    setSort(option.value);
                    setPage(1);
                  }}
                  style={[
                    styles.sortChip,
                    { borderColor: selected ? theme.secondary : theme.backgroundSelected },
                  ]}>
                  <ThemedText style={{ color: selected ? theme.secondary : theme.text }}>
                    {option.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : error && !visibleProducts.length ? (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>Products are unavailable</ThemedText>
              <ThemedText themeColor="textSecondary">{error}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={refreshCatalog}
                style={[styles.retryButton, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>
                  Try again
                </ThemedText>
              </Pressable>
            </ThemedView>
          ) : visibleProducts.length ? (
            <>
              {error ? (
                <View style={styles.inlineError}>
                  <ThemedText accessibilityRole="alert" style={{ color: theme.destructive }}>
                    {error}
                  </ThemedText>
                  <Pressable accessibilityRole="button" onPress={refreshCatalog}>
                    <ThemedText type="linkPrimary">Reload products</ThemedText>
                  </Pressable>
                </View>
              ) : null}
              <View style={styles.productGrid}>
                {visibleProducts.map((product) => <StoreProductCard key={product.id} product={product} />)}
              </View>
              {canLoadMore ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={loadingMore}
                  onPress={loadMore}
                  style={[styles.loadMoreButton, { borderColor: theme.backgroundSelected }]}>
                  {loadingMore ? (
                    <ActivityIndicator color={theme.primary} />
                  ) : (
                    <ThemedText style={{ color: theme.secondary, fontWeight: '700' }}>Load more</ThemedText>
                  )}
                </Pressable>
              ) : null}
            </>
          ) : (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>No matches found</ThemedText>
              <ThemedText themeColor="textSecondary">Try another search or choose a different aisle.</ThemedText>
            </ThemedView>
          )}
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
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: 112,
    gap: Spacing.four,
  },
  heading: {
    gap: Spacing.two,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontFamily: 'Fraunces',
    fontSize: 34,
    lineHeight: 41,
  },
  searchInput: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontFamily: 'Manrope',
    fontSize: 14,
  },
  categoryList: {
    gap: Spacing.two,
    paddingBottom: Spacing.one,
  },
  categoryChip: {
    minHeight: 38,
    justifyContent: 'center',
    borderRadius: 19,
    paddingHorizontal: Spacing.three,
  },
  sortChip: {
    minHeight: 38,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 19,
    paddingHorizontal: Spacing.three,
  },
  priceFilter: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  priceInput: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.two,
    fontFamily: 'Manrope',
    fontSize: 13,
  },
  applyPriceButton: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
  },
  loader: {
    paddingVertical: Spacing.six,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
  inlineError: {
    gap: Spacing.two,
  },
  retryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
  },
  loadMoreButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
    marginTop: Spacing.two,
  },
});
