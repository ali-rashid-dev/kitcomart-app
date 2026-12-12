import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StoreProductCard } from '@/components/store-product-card';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getHome, type CatalogHome } from '@/services/catalog';

export default function HomeScreen() {
  const theme = useTheme();
  const [home, setHome] = useState<CatalogHome>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    getHome()
      .then(({ data }) => {
        if (active) setHome(data);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Unable to load the market.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const products = [...(home?.recentProducts ?? []), ...(home?.moreToExplore ?? [])];

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Image
              accessibilityLabel="Kitcomart"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-logo.png')}
              style={[styles.logo, { backgroundColor: '#FFFFFF' }]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open account"
              onPress={() => router.push('/(tabs)/account')}
              style={[styles.accountButton, { backgroundColor: theme.accent }]}>
              <SymbolView
                name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }}
                size={22}
                tintColor={theme.secondary}
              />
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(tabs)/explore')}
            style={[styles.searchBar, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={18}
              tintColor={theme.textSecondary}
            />
            <ThemedText themeColor="textSecondary">Search groceries and essentials</ThemedText>
          </Pressable>

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <ThemedText style={styles.location}>FAISALABAD, PAKISTAN</ThemedText>
              <ThemedText style={styles.heroTitle}>
                Ghar Ka Har{'\n'}Zaroori Saaman.
              </ThemedText>
              <ThemedText style={styles.heroSubtitle}>
                Everyday groceries, carefully packed for your home.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/explore')}
                style={({ pressed }) => [styles.shopButton, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
                <ThemedText style={[styles.shopButtonText, { color: theme.primaryForeground }]}>Shop now</ThemedText>
              </Pressable>
            </View>
            <Image
              accessibilityLabel="Kitcomart shopper with groceries"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-hero.png')}
              style={styles.heroImage}
            />
          </View>

          {home?.promotionalBanners[0] ? (
            <Image
              accessibilityLabel={home.promotionalBanners[0].altText}
              contentFit="cover"
              source={{ uri: home.promotionalBanners[0].imageUrl }}
              style={styles.promoImage}
              transition={200}
            />
          ) : null}

          <View style={styles.sectionHeader}>
            <View>
              <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>AISLES</ThemedText>
              <ThemedText style={styles.sectionTitle}>Shop by category</ThemedText>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/explore')}>
              <ThemedText type="linkPrimary">View all</ThemedText>
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {home?.categories.map((category) => (
              <Pressable
                accessibilityRole="button"
                key={category.id}
                onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category: category.id } })}
                style={styles.categoryItem}>
                <View style={[styles.categoryImageFrame, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
                  {category.imageUrl ? (
                    <Image contentFit="cover" source={{ uri: category.imageUrl }} style={StyleSheet.absoluteFill} />
                  ) : (
                    <ThemedText style={styles.categoryEmoji}>{category.emoji ?? '🛍️'}</ThemedText>
                  )}
                </View>
                <ThemedText numberOfLines={2} style={styles.categoryName}>{category.name}</ThemedText>
              </Pressable>
            ))}
            {!loading && !home?.categories.length ? (
              <ThemedText themeColor="textSecondary">Browse all of our grocery essentials.</ThemedText>
            ) : null}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <View>
              <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>FRESH TO THE MARKET</ThemedText>
              <ThemedText style={styles.sectionTitle}>Recently added</ThemedText>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/explore')}>
              <ThemedText type="linkPrimary">Browse all</ThemedText>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={styles.loader} />
          ) : error ? (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>The market is taking a moment</ThemedText>
              <ThemedText themeColor="textSecondary">{error}</ThemedText>
              <Pressable onPress={() => router.push('/(tabs)/explore')}>
                <ThemedText type="linkPrimary">Try browsing the catalog</ThemedText>
              </Pressable>
            </ThemedView>
          ) : products.length ? (
            <View style={styles.productGrid}>
              {products.map((product) => <StoreProductCard key={product.id} product={product} />)}
            </View>
          ) : (
            <ThemedView type="backgroundElement" style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>No products to show yet</ThemedText>
              <ThemedText themeColor="textSecondary">New grocery essentials will appear here soon.</ThemedText>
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
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: 112,
    gap: Spacing.four,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    width: 166,
    height: 58,
  },
  accountButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
  },
  searchBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
  },
  hero: {
    minHeight: 218,
    overflow: 'hidden',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#2D4A3E',
    padding: Spacing.four,
  },
  heroCopy: {
    width: '66%',
    gap: Spacing.two,
    zIndex: 1,
  },
  location: {
    color: '#D5E7D9',
    fontSize: 9,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontFamily: 'Fraunces',
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
  },
  heroSubtitle: {
    color: '#E8F0E9',
    fontSize: 11,
    lineHeight: 16,
  },
  shopButton: {
    alignSelf: 'flex-start',
    minHeight: 38,
    justifyContent: 'center',
    borderRadius: 9,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one,
  },
  shopButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroImage: {
    position: 'absolute',
    width: '52%',
    height: '100%',
    right: -8,
    bottom: 0,
  },
  promoImage: {
    width: '100%',
    aspectRatio: 2.5,
    borderRadius: 12,
    backgroundColor: '#F2ECE3',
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
  categoryList: {
    gap: Spacing.three,
    paddingBottom: Spacing.one,
  },
  categoryItem: {
    width: 78,
    alignItems: 'center',
    gap: Spacing.two,
  },
  categoryImageFrame: {
    width: 72,
    height: 72,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 14,
  },
  categoryEmoji: {
    fontSize: 26,
  },
  categoryName: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
  pressed: {
    opacity: 0.78,
  },
});
