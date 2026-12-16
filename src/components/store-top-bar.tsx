import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useCartState } from '@/services/cart-queries';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Bell, Settings, ShoppingCart } from 'lucide-react-native';
import { View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

export function StoreTopBar() {
  const theme = useTheme();
  const { totals } = useCartState();

  return (
    <View className="w-full border-b border-border bg-background">
      <View className="w-full max-w-[800px] flex-row items-center justify-between self-center px-4 py-2">
        <View className="rounded-lg bg-surface px-2">
          <Image
            accessibilityLabel="Kitcomart"
            contentFit="contain"
            contentPosition="left center"
            source={require('@/assets/images/kitcomart-logo.png')}
            style={{ width: 142, height: 60 }}
          />
        </View>
        <View className="flex-row items-center gap-1">
          <Button
            accessibilityLabel="Notifications"
            className="h-10 w-10 rounded-xl"
            onPress={() => router.push('/(tabs)/orders')}
            size="icon"
            variant="ghost">
            <Bell color={theme.textSecondary} size={20} />
          </Button>
          <Button
            accessibilityLabel={`Shopping cart, ${totals.itemCount} items`}
            className="relative h-10 w-10 rounded-xl"
            onPress={() => router.push('/cart')}
            size="icon"
            variant="ghost">
            <ShoppingCart color={theme.textSecondary} size={20} />
            {totals.itemCount > 0 ? (
              <Badge
                className="absolute -right-1 -top-1 h-5 min-w-5 border-background px-1"
                variant="destructive">
                <Text className="text-[9px] font-bold">
                  {totals.itemCount > 99 ? '99+' : totals.itemCount}
                </Text>
              </Badge>
            ) : null}
          </Button>
          <Button
            accessibilityLabel="Settings"
            className="h-10 w-10 rounded-xl"
            onPress={() => router.push('/settings')}
            size="icon"
            variant="ghost">
            <Settings color={theme.primary} size={20} />
          </Button>
        </View>
      </View>
    </View>
  );
}
