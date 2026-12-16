import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { customerApi, type CustomerOrder } from '@/lib/api';
import { useAuth } from '@/features/auth/use-auth';
import { queryKeys } from '@/services/query-client';

const statusLabels: Record<CustomerOrder['status'], string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function formatPrice(value: number) {
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value)}`;
}

export default function OrdersScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const accountId = user?.id ?? null;
  const query = useQuery({
    queryKey: queryKeys.orders(accountId),
    queryFn: ({ signal }) => customerApi.orders(signal).then((result) => result.data),
    enabled: Boolean(accountId),
  });

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <FlatList
          data={query.data ?? []}
          keyExtractor={(order) => order.id}
          contentContainerClassName="px-5 pb-28 pt-5"
          contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching}
              onRefresh={() => void query.refetch()}
              tintColor={theme.primary}
            />
          }
          ListHeaderComponent={
            <View className="mb-5 rounded-2xl border p-5" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
              <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primaryText }}>
                ORDER HISTORY
              </ThemedText>
              <ThemedText type="subtitle" className="mt-1 text-[29px] leading-[37px]">Your orders</ThemedText>
              <ThemedText themeColor="textSecondary" className="mt-2 text-sm leading-5">
                Review order status, delivery details, and past purchases.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/explore')}
                className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-xl"
                style={{ backgroundColor: theme.primary }}>
                <MaterialCommunityIcons name="shopping" size={17} color={theme.primaryForeground} />
                <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Shop groceries</ThemedText>
              </Pressable>
            </View>
          }
          ListEmptyComponent={
            query.isPending ? (
              <View className="gap-3">
                {[0, 1, 2].map((index) => (
                  <View key={index} className="h-36 rounded-2xl border" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }} />
                ))}
              </View>
            ) : query.isError ? (
              <View className="items-center gap-3 rounded-2xl border p-6" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.destructive }}>
                <MaterialCommunityIcons name="alert-circle-outline" size={30} color={theme.destructive} />
                <ThemedText className="text-center font-bold">We couldn&apos;t load your orders</ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center">
                  {query.error instanceof Error ? query.error.message : 'Please try again.'}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void query.refetch()}
                  className="min-h-11 justify-center rounded-xl px-5"
                  style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Retry</ThemedText>
                </Pressable>
              </View>
            ) : (
              <View className="items-center gap-3 rounded-2xl border px-6 py-12" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <View className="h-14 w-14 items-center justify-center rounded-xl" style={{ backgroundColor: theme.accent }}>
                  <MaterialCommunityIcons name="package-variant" size={28} color={theme.primary} />
                </View>
                <ThemedText className="font-display text-2xl">No orders yet</ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center">
                  Your orders will appear here after checkout.
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/(tabs)/explore')}
                  className="mt-2 min-h-11 justify-center rounded-xl border px-5"
                  style={{ borderColor: theme.backgroundSelected }}>
                  <ThemedText className="font-bold">Browse products</ThemedText>
                </Pressable>
              </View>
            )
          }
          renderItem={({ item: order }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/order/[id]', params: { id: order.id } })}
              className="mb-3 gap-3 rounded-2xl border p-4"
              style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
              <View className="flex-row items-start justify-between gap-3">
                <View className="gap-1">
                  <ThemedText className="text-xs" themeColor="textSecondary">Order {order.code}</ThemedText>
                  <ThemedText className="font-display text-lg">{formatDate(order.placedAt)}</ThemedText>
                </View>
                <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: theme.accent }}>
                  <ThemedText className="text-xs font-bold" style={{ color: theme.secondary }}>
                    {statusLabels[order.status]}
                  </ThemedText>
                </View>
              </View>
              <View className="flex-row items-center justify-between border-t pt-3" style={{ borderColor: theme.backgroundSelected }}>
                <ThemedText themeColor="textSecondary">{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</ThemedText>
                <ThemedText className="font-bold" style={{ color: theme.secondary }}>{formatPrice(order.total)}</ThemedText>
              </View>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}
