import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { StoreProductCard } from '@/components/store-product-card';
import { StoreTopBar } from '@/components/store-top-bar';
import { ShopFilterSheet, type ShopBrandOption, type ShopSortValue } from '@/components/shop-filter-sheet';
import { Text } from '@/components/ui/text';
import { MaxContentWidth, Radii, ShadowMetrics, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  getAllProducts,
  getCategories,
  getProducts,
  type CatalogCategory,
  type CatalogProduct,
  type CatalogProductFilters,
} from '@/services/catalog';
import { queryKeys } from '@/services/query-client';

const PAGE_SIZE = 20;
const PRICE_PATTERN = /^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/;
const EMPTY_CATEGORIES: CatalogCategory[] = [];

function firstParam(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : value?.[0] ?? '';
}

function resolveCategoryId(
  value: string,
  categories: CatalogCategory[],
  categoriesLoading: boolean,
): string {
  const normalized = value.trim().toLowerCase();
  const match = categories.find(
    (category) =>
      category.id.toLowerCase() === normalized ||
      category.slug.toLowerCase() === normalized ||
      category.name.toLowerCase() === normalized,
  );
  if (match) return match.id;
  return categoriesLoading ? value : '';
}

function resolveBrandId(value: string, brands: ShopBrandOption[]): string {
  const normalized = value.trim().toLowerCase();
  return (
    brands.find(
      (brand) =>
        brand.id.toLowerCase() === normalized ||
        brand.name.toLowerCase() === normalized,
    )?.id ?? value
  );
}

function isWithinRange(value: string, minimumPrice: string, maximumPrice: string): boolean {
  const amount = Number(value);
  return (!minimumPrice || amount >= Number(minimumPrice)) &&
    (!maximumPrice || amount <= Number(maximumPrice));
}

function matchesFiltersForCount(
  product: CatalogProduct,
  filters: {
    search: string;
    categories: string[];
    brands: string[];
    minimumPrice: string;
    maximumPrice: string;
    inStockOnly: boolean;
  },
): boolean {
  const query = filters.search.trim().toLowerCase();
  if (
    query &&
    !product.name.toLowerCase().includes(query) &&
    !product.description?.toLowerCase().includes(query)
  ) {
    return false;
  }
  if (
    filters.categories.length > 0 &&
    !filters.categories.includes(product.category?.id ?? '')
  ) {
    return false;
  }
  if (filters.brands.length > 0 && !filters.brands.includes(product.brand?.id ?? '')) {
    return false;
  }
  if (filters.minimumPrice || filters.maximumPrice) {
    const priceMatches = product.variantsEnabled
      ? product.variants.some((variant) =>
          isWithinRange(variant.price, filters.minimumPrice, filters.maximumPrice),
        )
      : isWithinRange(product.price, filters.minimumPrice, filters.maximumPrice);
    if (!priceMatches) return false;
  }
  if (filters.inStockOnly && product.availability === 'unavailable') return false;
  return true;
}

function LoadingGrid() {
  return (
    <View className="flex-row flex-wrap justify-between gap-y-3">
      {Array.from({ length: 6 }, (_, index) => (
        <View
          key={index}
          className="mb-3 overflow-hidden rounded-xl border border-border bg-card"
          style={{ width: '48%' }}>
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
  );
}

function ActiveFilterChip({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Remove filter ${label}`}
      className="min-h-11 flex-row items-center gap-1.5 rounded-full border px-3"
      onPress={onPress}
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
      <Text numberOfLines={1} className="max-w-[180px] text-xs font-semibold">
        {label}
      </Text>
      <X color={theme.textSecondary} size={14} />
    </Pressable>
  );
}

export function StorefrontShopScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    category?: string | string[];
    brand?: string | string[];
    search?: string | string[];
    q?: string | string[];
    query?: string | string[];
    focus?: string | string[];
  }>();
  const initialCategory = firstParam(params.category);
  const initialBrand = firstParam(params.brand);
  const initialSearch = firstParam(params.search) || firstParam(params.q) || firstParam(params.query);
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch.trim());
  const [categoryValues, setCategoryValues] = useState(
    initialCategory ? [initialCategory] : [],
  );
  const [brandValues, setBrandValues] = useState(initialBrand ? [initialBrand] : []);
  const [minimumPrice, setMinimumPrice] = useState('');
  const [maximumPrice, setMaximumPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<ShopSortValue>('featured');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: async ({ signal }) => (await getCategories(signal)).data,
    staleTime: 30 * 60 * 1000,
  });
  const categories = categoriesQuery.data ?? EMPTY_CATEGORIES;
  const categoryIds = useMemo(
    () =>
      Array.from(
        new Set(
          categoryValues
            .map((value) =>
              resolveCategoryId(value, categories, categoriesQuery.isPending),
            )
            .filter(Boolean),
        ),
      ),
    [categories, categoriesQuery.isPending, categoryValues],
  );

  const filterOptionsQuery = useQuery({
    queryKey: ['catalog', 'shop-filter-options'],
    queryFn: ({ signal }) => getAllProducts(signal),
    enabled: filterSheetOpen || Boolean(initialBrand),
    staleTime: 30 * 60 * 1000,
  });
  const filterOptionProducts = filterOptionsQuery.data;

  const brandOptions = useMemo(() => {
    const brandsById = new Map<string, ShopBrandOption>();
    for (const product of filterOptionProducts ?? []) {
      if (product.brand) brandsById.set(product.brand.id, product.brand);
    }
    return Array.from(brandsById.values()).sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  }, [filterOptionProducts]);
  const brandIds = useMemo(
    () =>
      Array.from(
        new Set(
          brandValues.map((value) => resolveBrandId(value, brandOptions)),
        ),
      ),
    [brandOptions, brandValues],
  );
  const selectedCategoryId = categoryIds.length === 1 ? categoryIds[0] : '';

  const apiFilters = useMemo<CatalogProductFilters>(
    () => ({
      search: debouncedSearch || undefined,
      category: categoryIds.length === 1 ? categoryIds[0] : undefined,
      brand: brandIds.length === 1 ? brandIds[0] : undefined,
      minPrice: minimumPrice || undefined,
      maxPrice: maximumPrice || undefined,
      sort: sort === 'featured' ? 'newest' : sort,
    }),
    [brandIds, categoryIds, debouncedSearch, maximumPrice, minimumPrice, sort],
  );
  const productsQuery = useInfiniteQuery({
    queryKey: [...queryKeys.products(apiFilters), categoryIds, brandIds],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getProducts(PAGE_SIZE, pageParam, apiFilters, signal),
    getNextPageParam: (lastPage, pages) => {
      const pagination = lastPage.meta?.pagination;
      if (pagination) return pagination.hasNextPage ? pagination.page + 1 : undefined;
      return lastPage.data.length === PAGE_SIZE ? pages.length + 1 : undefined;
    },
    staleTime: 60 * 1000,
  });
  const fetchNextPage = productsQuery.fetchNextPage;

  const loadedProducts = useMemo(
    () => productsQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [productsQuery.data],
  );
  const products = useMemo(
    () =>
      loadedProducts.filter(
        (product) =>
          (!categoryIds.length || categoryIds.includes(product.category?.id ?? '')) &&
          (!brandIds.length || brandIds.includes(product.brand?.id ?? '')) &&
          (!inStockOnly || product.availability !== 'unavailable'),
      ),
    [brandIds, categoryIds, inStockOnly, loadedProducts],
  );
  const productCount = useMemo(() => {
    if (inStockOnly || categoryIds.length > 1 || brandIds.length > 1) {
      if (!filterOptionProducts) return products.length;
      return filterOptionProducts.filter((product) =>
        matchesFiltersForCount(product, {
          search: debouncedSearch,
          categories: categoryIds,
          brands: brandIds,
          minimumPrice,
          maximumPrice,
          inStockOnly,
        }),
      ).length;
    }
    return productsQuery.data?.pages[0]?.meta?.pagination?.totalItems ?? products.length;
  }, [
    brandIds,
    categoryIds,
    debouncedSearch,
    filterOptionProducts,
    inStockOnly,
    maximumPrice,
    minimumPrice,
    products.length,
    productsQuery.data,
  ]);
  const isLoading = productsQuery.isPending;
  const loadingMore = productsQuery.isFetchingNextPage;
  const canLoadMore = Boolean(productsQuery.hasNextPage);
  const productError =
    productsQuery.error instanceof Error ? productsQuery.error.message : undefined;
  const categoryError =
    categoriesQuery.error instanceof Error ? categoriesQuery.error.message : undefined;
  const filterOptionsError =
    filterOptionsQuery.error instanceof Error ? filterOptionsQuery.error.message : undefined;
  const brandOptionsLoading =
    filterOptionsQuery.isPending && filterOptionsQuery.fetchStatus !== 'idle';

  useEffect(() => {
    if (
      (inStockOnly || categoryIds.length > 1 || brandIds.length > 1) &&
      !isLoading &&
      products.length === 0 &&
      loadedProducts.length > 0 &&
      canLoadMore &&
      !loadingMore &&
      !productsQuery.isFetchNextPageError
    ) {
      void fetchNextPage();
    }
  }, [
    canLoadMore,
    brandIds.length,
    categoryIds.length,
    inStockOnly,
    isLoading,
    loadedProducts.length,
    loadingMore,
    productsQuery.isFetchNextPageError,
    products.length,
    fetchNextPage,
  ]);

  const countProducts = filterOptionProducts ?? loadedProducts;
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of countProducts) {
      if (product.category) {
        counts.set(product.category.id, (counts.get(product.category.id) ?? 0) + 1);
      }
    }
    return counts;
  }, [countProducts]);
  const activeFiltersCount = [
    Boolean(debouncedSearch),
    inStockOnly,
  ].filter(Boolean).length + categoryIds.length + brandIds.length;

  function applyPriceRange(minimum: string, maximum: string): string | undefined {
    if (
      (minimum && !PRICE_PATTERN.test(minimum)) ||
      (maximum && !PRICE_PATTERN.test(maximum)) ||
      Number(minimum || 0) > 10_000_000 ||
      Number(maximum || 0) > 10_000_000
    ) {
      return 'Enter a valid price with up to two decimal places.';
    }
    if (minimum && maximum && Number(minimum) > Number(maximum)) {
      return 'Maximum price must be greater than or equal to minimum price.';
    }
    setMinimumPrice(minimum);
    setMaximumPrice(maximum);
    return undefined;
  }

  function resetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setCategoryValues([]);
    setBrandValues([]);
    setMinimumPrice('');
    setMaximumPrice('');
    setInStockOnly(false);
    setSort('featured');
  }

  function clearSearch() {
    setSearch('');
    setDebouncedSearch('');
  }

  function refreshCatalog() {
    void queryClient.resetQueries({
      queryKey: [...queryKeys.products(apiFilters), categoryIds, brandIds],
      exact: true,
    });
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories, exact: true });
    void queryClient.invalidateQueries({ queryKey: ['catalog', 'shop-filter-options'], exact: true });
  }

  function loadMore() {
    if (canLoadMore && !loadingMore) void fetchNextPage();
  }

  const activeChips = [
    debouncedSearch
      ? { key: 'search', label: `"${debouncedSearch}"`, onPress: clearSearch }
      : null,
    ...categoryIds.map((id) => ({
      key: `category-${id}`,
      label: categories.find((category) => category.id === id)?.name ?? id,
      onPress: () =>
        setCategoryValues((current) =>
          current.filter(
            (value) =>
              resolveCategoryId(value, categories, categoriesQuery.isPending) !== id,
          ),
        ),
    })),
    ...brandIds.map((id) => ({
      key: `brand-${id}`,
      label: brandOptions.find((brand) => brand.id === id)?.name ?? id,
      onPress: () =>
        setBrandValues((current) =>
          current.filter((value) => resolveBrandId(value, brandOptions) !== id),
        ),
    })),
    inStockOnly
      ? { key: 'stock', label: 'In Stock Only', onPress: () => setInStockOnly(false) }
      : null,
  ].filter((chip): chip is { key: string; label: string; onPress: () => void } => Boolean(chip));

  const header = (
    <View className="mb-5 gap-5">
      <View className="gap-2">
        <Text className="text-xs font-semibold uppercase tracking-[1.8px] text-primary">
          Home  ›  Products
        </Text>
        <Text className="font-display text-[30px] leading-[37px]">The market shelf</Text>
        <Text className="text-sm leading-5 text-muted-foreground">
          Quality grains, spices, oils, beverages and pantry staples for your weekly and monthly shop.
        </Text>
      </View>

      <View
        className="min-h-12 flex-row items-center gap-2 rounded-2xl border px-3"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
        <Search color={theme.textSecondary} size={18} />
        <TextInput
          accessibilityLabel="Search products by name, brand or SKU"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={100}
          onChangeText={setSearch}
          autoFocus={firstParam(params.focus) === 'search' || Boolean(initialSearch)}
          placeholder="Search by product, brand or SKU…"
          placeholderTextColor={theme.textSecondary}
          returnKeyType="search"
          style={{ color: theme.text, flex: 1, fontSize: 15, minHeight: 48 }}
          value={search}
        />
        {search ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            className="h-11 w-11 items-center justify-center rounded-full"
            onPress={clearSearch}>
            <X color={theme.textSecondary} size={17} />
          </Pressable>
        ) : null}
      </View>

      {categories.length ? (
        <View className="gap-2">
          <Text className="text-[11px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
            Browse categories
          </Text>
          <FlatList
            horizontal
            data={categories}
            keyExtractor={(category) => category.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: Spacing.two, paddingRight: Spacing.two }}
            ListHeaderComponent={
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: !categoryIds.length }}
                className="min-h-11 justify-center rounded-full px-4"
                onPress={() => setCategoryValues([])}
                style={{ backgroundColor: categoryIds.length ? theme.surface : theme.primary }}>
                <Text
                  className="text-sm font-bold"
                  style={{ color: categoryIds.length ? theme.text : theme.primaryForeground }}>
                  All
                </Text>
              </Pressable>
            }
            renderItem={({ item }) => {
              const selected = selectedCategoryId === item.id;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  className="min-h-11 justify-center rounded-full border px-4"
                  onPress={() => setCategoryValues(selected ? [] : [item.id])}
                  style={{
                    backgroundColor: selected ? theme.primary : theme.surface,
                    borderColor: selected ? theme.primary : theme.border,
                  }}>
                  <Text
                    numberOfLines={1}
                    className="text-sm"
                    style={{
                      color: selected ? theme.primaryForeground : theme.text,
                      fontWeight: selected ? '700' : '500',
                    }}>
                    {item.emoji ? `${item.emoji}  ` : ''}{item.name}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>
      ) : categoryError ? (
        <Text accessibilityRole="alert" className="text-xs text-alert-text">
          Categories could not be loaded: {categoryError}
        </Text>
      ) : categoriesQuery.isPending ? (
        <ActivityIndicator color={theme.primary} className="self-start" />
      ) : null}

      <View className="flex-row items-center justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="font-display text-xl">Products</Text>
          <Text className="mt-1 text-xs text-muted-foreground">
            {productsQuery.data ? `${productCount} products` : 'Fresh finds for your pantry'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open filters and sort"
          className="min-h-11 flex-row items-center gap-2 rounded-xl border px-3"
          onPress={() => setFilterSheetOpen(true)}
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
          <SlidersHorizontal color={theme.primary} size={17} />
          <Text className="text-sm font-semibold">Filters</Text>
          {activeFiltersCount ? (
            <View
              className="min-w-5 items-center justify-center rounded-full px-1"
              style={{ backgroundColor: theme.primary }}>
              <Text className="text-[10px] font-bold" style={{ color: theme.primaryForeground }}>
                {activeFiltersCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {activeChips.length ? (
        <View className="flex-row flex-wrap gap-2">
          {activeChips.map((chip) => (
            <ActiveFilterChip key={chip.key} label={chip.label} onPress={chip.onPress} />
          ))}
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center px-2"
            onPress={resetFilters}>
            <Text className="text-xs font-bold uppercase tracking-wider text-primary">
              Clear all
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <SafeAreaView className="flex-1">
        <StoreTopBar />
        <FlatList
          data={products}
          keyExtractor={(product) => product.id}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={({ item }) => <StoreProductCard product={item} width="48%" />}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          contentContainerStyle={{
            maxWidth: MaxContentWidth,
            width: '100%',
            alignSelf: 'center',
            paddingHorizontal: Spacing.three,
            paddingTop: Spacing.three,
            paddingBottom: 144,
          }}
          keyboardShouldPersistTaps="handled"
          onEndReached={loadMore}
          onEndReachedThreshold={0.55}
          refreshControl={
            <RefreshControl
              onRefresh={refreshCatalog}
              refreshing={productsQuery.isRefetching && !productsQuery.isFetchingNextPage}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={header}
          ListEmptyComponent={
            isLoading ? (
              <LoadingGrid />
            ) : productError ? (
              <View
                className="items-center gap-2 rounded-2xl border p-6"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <Text className="font-display text-lg">The shelf didn&apos;t load</Text>
                <Text className="text-center text-sm text-muted-foreground">{productError}</Text>
                <Pressable
                  accessibilityRole="button"
                  className="mt-2 min-h-11 justify-center rounded-xl px-5"
                  onPress={() => void productsQuery.refetch()}
                  style={{ backgroundColor: theme.primary }}>
                  <Text className="font-bold" style={{ color: theme.primaryForeground }}>
                    Retry
                  </Text>
                </Pressable>
              </View>
            ) : (inStockOnly || categoryIds.length > 1 || brandIds.length > 1) &&
              loadingMore ? (
              <ActivityIndicator color={theme.primary} className="py-12" />
            ) : (
              <View
                className="items-center gap-2 rounded-2xl border p-6"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                <Text className="font-display text-lg">No products found</Text>
                <Text className="text-center text-sm text-muted-foreground">
                  The shelf is empty for these filters. Try widening your price range or clearing a category.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  className="mt-2 min-h-11 justify-center rounded-xl px-5"
                  onPress={resetFilters}
                  style={{ backgroundColor: theme.primary }}>
                  <Text className="font-bold" style={{ color: theme.primaryForeground }}>
                    Reset filters
                  </Text>
                </Pressable>
              </View>
            )
          }
          ListFooterComponent={
            productsQuery.isFetchNextPageError ? (
              <View className="items-center gap-2 py-4">
                <Text accessibilityRole="alert" className="text-center text-sm text-alert-text">
                  {productError ?? 'More products could not be loaded.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  className="min-h-11 justify-center rounded-xl border px-4"
                  onPress={loadMore}
                  style={{ borderColor: theme.border }}>
                  <Text className="font-semibold text-primary">Try loading again</Text>
                </Pressable>
              </View>
            ) : loadingMore ? (
              <ActivityIndicator color={theme.primary} className="py-6" />
            ) : canLoadMore ? (
              <Pressable
                accessibilityRole="button"
                className="min-h-11 items-center justify-center rounded-xl border"
                onPress={loadMore}
                style={{ borderColor: theme.border }}>
                <Text className="font-semibold">Load more</Text>
              </Pressable>
            ) : products.length ? (
              <Text className="py-4 text-center text-xs text-muted-foreground">
                You&apos;ve reached the end of the shelf.
              </Text>
            ) : undefined
          }
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open filters and sort"
          className="absolute left-1/2 min-h-12 -translate-x-1/2 flex-row items-center gap-2 rounded-full px-6"
          onPress={() => setFilterSheetOpen(true)}
          style={{
            bottom: Math.max(insets.bottom, Spacing.two),
            backgroundColor: theme.primary,
            borderRadius: Radii.full,
            elevation: ShadowMetrics.button.elevation,
            shadowColor: theme.primary,
            shadowOffset: ShadowMetrics.button.offset,
            shadowOpacity: ShadowMetrics.button.opacity,
            shadowRadius: ShadowMetrics.button.radius,
          }}>
          <SlidersHorizontal color={theme.primaryForeground} size={17} />
          <Text className="text-sm font-bold" style={{ color: theme.primaryForeground }}>
            Filters &amp; Sort
          </Text>
          {activeFiltersCount ? (
            <Text className="text-xs font-bold" style={{ color: theme.primaryForeground }}>
              ({activeFiltersCount})
            </Text>
          ) : null}
        </Pressable>

        <ShopFilterSheet
          visible={filterSheetOpen}
          onClose={() => setFilterSheetOpen(false)}
          categories={categories}
          selectedCategories={categoryIds}
          onToggleCategory={(id) => {
            setCategoryValues((current) => {
              const isSelected = current.some(
                (value) =>
                  resolveCategoryId(value, categories, categoriesQuery.isPending) === id,
              );
              return isSelected
                ? current.filter(
                    (value) =>
                      resolveCategoryId(value, categories, categoriesQuery.isPending) !== id,
                  )
                : [...current, id];
            });
          }}
          onClearCategories={() => setCategoryValues([])}
          categoryCounts={categoryCounts}
          brands={brandOptions}
          selectedBrands={brandIds}
          onToggleBrand={(id) => {
            setBrandValues((current) => {
              const isSelected = current.some(
                (value) => resolveBrandId(value, brandOptions) === id,
              );
              return isSelected
                ? current.filter((value) => resolveBrandId(value, brandOptions) !== id)
                : [...current, id];
            });
          }}
          onClearBrands={() => setBrandValues([])}
          brandsLoading={brandOptionsLoading}
          brandsError={filterOptionsError}
          minimumPrice={minimumPrice}
          maximumPrice={maximumPrice}
          onApplyPriceRange={applyPriceRange}
          inStockOnly={inStockOnly}
          onToggleInStock={() => setInStockOnly((current) => !current)}
          sort={sort}
          onSelectSort={setSort}
          resultCount={productCount}
          onReset={resetFilters}
        />
      </SafeAreaView>
    </View>
  );
}
