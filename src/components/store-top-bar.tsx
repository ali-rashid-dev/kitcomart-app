import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { cartStore, useCartState } from '@/services/cart';

export function StoreTopBar() {
  const theme = useTheme();
  const { totals } = useCartState();

  useEffect(() => {
    void cartStore.load();
  }, []);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundElement,
          borderBottomColor: theme.backgroundSelected,
        },
      ]}>
      <View style={styles.content}>
        <Image
          accessibilityLabel="Kitcomart"
          contentFit="contain"
          contentPosition="left center"
          source={require('@/assets/images/kitcomart-logo.png')}
          style={styles.logo}
        />
        <View style={styles.actions}>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="Notifications"
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.accent,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <MaterialCommunityIcons name="bell-outline" size={22} color={theme.secondary} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Shopping cart, ${totals.itemCount} items`}
            onPress={() => router.push('/cart')}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.accent,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <MaterialCommunityIcons name="cart-outline" size={22} color={theme.secondary} />
            {totals.itemCount > 0 ? (
              <View style={[styles.cartBadge, { backgroundColor: theme.destructive }]}>
                <ThemedText style={styles.cartBadgeText}>
                  {totals.itemCount > 99 ? '99+' : totals.itemCount}
                </ThemedText>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderBottomWidth: StyleSheet.hairlineWidth,
    shadowColor: '#4A4036',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  logo: {
    width: 150,
    height: 68,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});