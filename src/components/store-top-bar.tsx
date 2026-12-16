import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { useCartState } from '@/services/cart-queries';

export function StoreTopBar() {
  const theme = useTheme();
  const { totals } = useCartState();

  return (
    <View
      className="w-full border-b shadow-md"
      style={{ backgroundColor: theme.backgroundElement, borderBottomColor: theme.backgroundSelected }}>
      <View className="w-full max-w-[800px] flex-row items-center justify-between self-center px-6 py-2">
        <Image
          accessibilityLabel="Kitcomart"
          contentFit="contain"
          contentPosition="left center"
          source={require('@/assets/images/kitcomart-logo.png')}
          style={{ width: 150, height: 68 }}
        />
        <View className="flex-row gap-3">
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="Notifications"
            className="h-10 w-10 items-center justify-center rounded-xl border"
            style={{ backgroundColor: theme.accent, borderColor: theme.backgroundSelected }}>
            <MaterialCommunityIcons name="bell-outline" size={22} color={theme.secondary} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Shopping cart, ${totals.itemCount} items`}
            onPress={() => router.push('/cart')}
            className="h-10 w-10 items-center justify-center rounded-xl border"
            style={{ backgroundColor: theme.accent, borderColor: theme.backgroundSelected }}>
            <MaterialCommunityIcons name="cart-outline" size={22} color={theme.secondary} />
            {totals.itemCount > 0 ? (
              <View className="absolute -right-1 -top-1 h-[18px] min-w-[18px] items-center justify-center rounded-full px-1" style={{ backgroundColor: theme.destructive }}>
                <ThemedText className="text-[9px] font-bold text-white">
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
