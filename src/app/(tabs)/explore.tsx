import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StoreProductCard } from '@/components/store-product-card';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getAllProducts, getCategories, type CatalogCategory, type CatalogProduct } from '@/services/catalog';

export default function ExploreScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ category?: string | string[] }>();
  const initialCategory = typeof params.category === 'string' ? params.category : '';
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getAllProducts()])
      .then(([categoryResult, allProducts]) => {
        if (!active) return;
        setCategories(categoryResult.data);
        setProducts(allProducts);
        setError(undefined);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unable to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  function retryCatalogLoad() {
    setError(undefined);
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  const visibleProducts = products.filter((product) => {
    const matchesCategory = !selectedCategory || product.category?.id === selectedCategory;
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery = !normalizedQuery || [product.name, product.category?.name, product.brand?.name]
      .some((value) => value?.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesQuery;
  });
  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heading}>
            <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>KITCOMART MARKET</ThemedText>
            <ThemedText style={styles.title}>Find your essentials</ThemedText>
            <ThemedText themeColor="textSecondary">Everyday groceries and household favorites.</ThemedText>
          </View>

          <TextInput
            accessibilityLabel="Search products"
            autoCapitalize="none"
            onChangeText={setQuery}
            placeholder="Search products, brands, or aisles"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            style={[styles.searchInput, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected, color: theme.text }]}
            value={query}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedCategory('')}
              style={[styles.categoryChip, { backgroundColor: selectedCategory ? theme.backgroundElement : theme.secondary }]}>
              <ThemedText style={{ color: selectedCategory ? theme.text : theme.secondaryForeground }}>All</ThemedText>
            </Pressable>
            {categories.map((category) => {
              const selected = selectedCategory === category.id;
              return (
                <Pressable
                  accessibilityRole="button"
                  key={category.id}
                  onPress={() => setSelectedCategory(selected ? '' : category.id)}
                  style={[styles.categoryChip, { backgroundColor: selected ? theme.secondary : theme.backgroundElement }]}>
                  <ThemedText style={{ color: selected ? theme.secondaryForeground : theme.text }}>{category.name}</ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : error ? (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>Products are unavailable</ThemedText>
              <ThemedText themeColor="textSecondary">{error}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={retryCatalogLoad}
                style={[styles.retryButton, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>
                  Try again
                </ThemedText>
              </Pressable>
            </ThemedView>
          ) : visibleProducts.length ? (
            <View style={styles.productGrid}>
              {visibleProducts.map((product) => <StoreProductCard key={product.id} product={product} />)}
            </View>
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
    fontSize: 30,
    lineHeight: 37,
  },
  searchInput: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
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
  retryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
  },
});
