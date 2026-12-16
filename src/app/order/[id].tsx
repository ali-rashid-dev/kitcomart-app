import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { customerApi } from '@/lib/api';
import { useAuth } from '@/features/auth/use-auth';
import { queryKeys } from '@/services/query-client';

function formatPrice(value: number) {
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value)}`;
}

export default function OrderDetailScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const accountId = user?.id ?? null;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orderId = typeof id === 'string' ? id : '';
  const query = useQuery({
    queryKey: queryKeys.order(accountId, orderId),
    queryFn: ({ signal }) => customerApi.order(orderId, signal).then((result) => result.data),
    enabled: Boolean(accountId && orderId),
  });
  const order = query.data;

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={theme.primary} />}
          contentContainerClassName="gap-5 px-5 pb-10 pt-5"
          contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)/orders');
            }}
            className="min-h-11 self-start flex-row items-center gap-1">
            <MaterialCommunityIcons name="chevron-left" size={22} color={theme.secondary} />
            <ThemedText className="font-bold" style={{ color: theme.secondary }}>Back</ThemedText>
          </Pressable>

          {query.isPending ? (
            <View className="h-48 rounded-2xl border" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }} />
          ) : query.isError ? (
            <View className="items-center gap-3 rounded-2xl border p-6" style={{ borderColor: theme.destructive, backgroundColor: theme.backgroundElement }}>
              <ThemedText className="text-center font-bold">Order details unavailable</ThemedText>
              <ThemedText themeColor="textSecondary" className="text-center">{query.error instanceof Error ? query.error.message : 'Please try again.'}</ThemedText>
              <Pressable onPress={() => void query.refetch()} className="min-h-11 justify-center rounded-xl px-5" style={{ backgroundColor: theme.primary }}>
                <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Retry</ThemedText>
              </Pressable>
            </View>
          ) : order ? (
            <>
              <View className="rounded-2xl border p-5" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <ThemedText themeColor="textSecondary" className="text-xs">Order {order.code}</ThemedText>
                <ThemedText className="mt-1 font-display text-2xl">{order.status.replaceAll('_', ' ')}</ThemedText>
                <ThemedText themeColor="textSecondary" className="mt-2">{order.deliverySlot}</ThemedText>
              </View>

              <View className="gap-3 rounded-2xl border p-4" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <ThemedText className="font-display text-xl">Items</ThemedText>
                {order.items.map((item) => (
                  <View key={`${item.productId}:${item.variantId ?? 'simple'}`} className="flex-row justify-between gap-3 border-t py-3" style={{ borderColor: theme.backgroundSelected }}>
                    <View className="flex-1 gap-1">
                      <ThemedText className="font-bold">{item.name}</ThemedText>
                      <ThemedText themeColor="textSecondary" className="text-xs">{item.quantity} × {item.unit}</ThemedText>
                    </View>
                    <ThemedText className="font-bold" style={{ color: theme.secondary }}>{formatPrice(item.price * item.quantity)}</ThemedText>
                  </View>
                ))}
              </View>

              <View className="gap-2 rounded-2xl border p-4" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <ThemedText className="font-display text-xl">Delivery address</ThemedText>
                <ThemedText className="mt-1 font-bold">{order.address.fullName}</ThemedText>
                <ThemedText themeColor="textSecondary">
                  {order.address.house}, {order.address.street}, {order.address.area}, {order.address.city} {order.address.postal}
                </ThemedText>
                <ThemedText themeColor="textSecondary">{order.address.phone}</ThemedText>
              </View>

              <View className="rounded-2xl border p-4" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <View className="flex-row justify-between">
                  <ThemedText className="font-bold">Total</ThemedText>
                  <ThemedText className="font-bold" style={{ color: theme.secondary }}>{formatPrice(order.total)}</ThemedText>
                </View>
              </View>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
