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
              style={styles.logo}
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

          {home?.promotionalBanners[0] ? (
            <Image
              accessibilityLabel={home.promotionalBanners[0].altText}
              contentFit="cover"
              source={{ uri: home.promotionalBanners[0].imageUrl }}
              style={styles.promoImage}
              transition={200}
            />
          ) : null}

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
              <ThemedText style={styles.location}>EVERYDAY ESSENTIALS</ThemedText>
              <ThemedText style={styles.heroTitle}>
                Ghar Ka Har{'\n'}<ThemedText style={styles.heroAccent}>Zaroori</ThemedText> Saaman.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/explore')}
                style={({ pressed }) => [styles.shopButton, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
                <ThemedText style={[styles.shopButtonText, { color: theme.primaryForeground }]}>Shop now  ›</ThemedText>
              </Pressable>
            </View>
            <ThemedText accessibilityElementsHidden style={styles.heroWordmark}>kitcomart</ThemedText>
            <Image
              accessibilityLabel="Kitcomart shopper with groceries"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-hero.png')}
              style={styles.heroImage}
            />
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>AISLES</ThemedText>
              <ThemedText style={styles.sectionTitle}>Shop groceries & essentials</ThemedText>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/explore')}>
              <ThemedText type="linkPrimary">See all  ›</ThemedText>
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

          <View style={[styles.promoCallout, { backgroundColor: theme.secondary }]}>
            <View style={styles.promoCalloutCopy}>
              <ThemedText style={styles.promoEyebrow}>EVERYDAY ESSENTIALS</ThemedText>
              <ThemedText style={styles.promoTitle}>Stock up, made simple</ThemedText>
              <ThemedText style={styles.promoDescription}>
                Pantry staples and household favorites, all in one place.
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/explore')}
              style={[styles.promoButton, { backgroundColor: theme.primary }]}>
              <ThemedText style={{ color: theme.primaryForeground, fontWeight: '700' }}>Browse products  ›</ThemedText>
            </Pressable>
          </View>

          {home?.promotionalBanners[1] ? (
            <Image
              accessibilityLabel={home.promotionalBanners[1].altText}
              contentFit="cover"
              source={{ uri: home.promotionalBanners[1].imageUrl }}
              style={styles.promoImage}
              transition={200}
            />
          ) : null}

          <View style={styles.sectionHeader}>
            <View>
              <ThemedText style={[styles.eyebrow, { color: theme.primary }]}>THE MARKET</ThemedText>
              <ThemedText style={styles.sectionTitle}>Browse products</ThemedText>
            </View>
            <ThemedText themeColor="textSecondary" style={styles.productCount}>
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </ThemedText>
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
              <ThemedText themeColor="textSecondary">Please check back soon.</ThemedText>
            </ThemedView>
          )}

          {home?.promotionalBanners[2] ? (
            <Image
              accessibilityLabel={home.promotionalBanners[2].altText}
              contentFit="cover"
              source={{ uri: home.promotionalBanners[2].imageUrl }}
              style={styles.promoImage}
              transition={200}
            />
          ) : null}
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
    minHeight: 200,
    overflow: 'hidden',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#2D4A3E',
    padding: Spacing.three,
  },
  heroCopy: {
    width: '58%',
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
    fontSize: 27,
    lineHeight: 31,
    fontWeight: '700',
  },
  heroAccent: {
    color: '#A8D4B8',
    fontFamily: 'Fraunces',
    fontWeight: '700',
  },
  heroWordmark: {
    position: 'absolute',
    top: 24,
    left: 18,
    color: 'rgba(255,255,255,0.07)',
    fontFamily: 'Fraunces',
    fontSize: 46,
    fontWeight: '700',
    letterSpacing: -2,
  },
  shopButton: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 11,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one,
    shadowColor: '#D96C3F',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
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
  promoCallout: {
    gap: Spacing.three,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 22,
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
    fontSize: 21,
    lineHeight: 27,
  },
  productCount: {
    fontSize: 12,
  },
  categoryList: {
    gap: Spacing.three,
    paddingBottom: Spacing.one,
  },
  categoryItem: {
    width: 80,
    alignItems: 'center',
    gap: 6,
  },
  categoryImageFrame: {
    width: 64,
    height: 64,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 15,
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
