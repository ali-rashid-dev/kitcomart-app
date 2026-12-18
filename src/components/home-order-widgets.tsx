import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  CalendarDays,
  CheckCircle,
  ChevronRight,
  Clock3,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';
import { customerApi, type CustomerOrder, type OrderStatus } from '@/lib/api';
import { queryKeys } from '@/services/query-client';

const LIFECYCLE: OrderStatus[] = ['placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered'];
const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
const STATUS_HINT: Record<OrderStatus, string> = {
  placed: 'We received your order and are processing it.',
  confirmed: 'Store confirmed your order and items are being assigned.',
  packed: 'Items have been picked and carefully packed for delivery.',
  out_for_delivery: 'Your basket is on its way to your address.',
  delivered: 'Your order has been delivered safely to your address.',
  cancelled: 'Order was cancelled.',
};
const STATUS_ICONS = {
  placed: ShoppingBag,
  confirmed: CheckCircle,
  packed: PackageCheck,
  out_for_delivery: Truck,
  delivered: CheckCircle,
  cancelled: ShoppingBag,
};

function formatPrice(value: number) {
  return `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(value)}`;
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-PK', options).format(date);
}

function formatDeliveryDeadline(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const datePart = new Intl.DateTimeFormat('en-PK', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  const timePart = new Intl.DateTimeFormat('en-PK', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return `${datePart} by ${timePart}`;
}

function ActiveOrderTracker({ order }: { order: CustomerOrder }) {
  const theme = useTheme();
  const currentIndex = LIFECYCLE.indexOf(order.status);
  const StatusIcon = STATUS_ICONS[order.status];
  return (
    <View className="rounded-2xl border p-4" style={{ backgroundColor: theme.surface, borderColor: theme.primary }}>
      <View className="flex-row items-center justify-between gap-2 border-b pb-3" style={{ borderColor: theme.border }}>
        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          <View className="h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: theme.accent }}>
            <StatusIcon color={theme.primary} size={16} />
          </View>
          <View className="min-w-0 flex-1">
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="font-display text-sm font-bold">Order {order.code}</Text>
              <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${theme.primary}26` }}>
                <Text className="text-[10px] font-bold uppercase tracking-wide" style={{ color: theme.primaryText }}>
                  {STATUS_LABEL[order.status]}
                </Text>
              </View>
            </View>
            <Text className="mt-0.5 text-xs text-muted-foreground">
              {STATUS_HINT[order.status]}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 flex-row items-center gap-1 px-1"
          onPress={() => router.push('/(tabs)/orders')}>
          <Text className="text-xs font-semibold text-primary">Details</Text>
          <ChevronRight color={theme.primary} size={14} />
        </Pressable>
      </View>

      <View className="mt-3">
        <View className="relative flex-row items-start justify-between px-2">
          <View className="absolute left-6 right-6 top-3 h-1" style={{ backgroundColor: theme.muted }} />
          <View
            className="absolute left-6 top-3 h-1"
            style={{
              backgroundColor: theme.primary,
              width: `${Math.max(0, currentIndex / (LIFECYCLE.length - 1)) * 100}%`,
            }}
          />
          {LIFECYCLE.map((step, index) => {
            const done = index <= currentIndex;
            return (
              <View
                key={step}
                accessibilityLabel={`${index + 1}. ${STATUS_LABEL[step]}`}
                className="z-10 items-center gap-1 bg-surface px-1">
                <View
                  className="h-6 w-6 items-center justify-center rounded-full"
                  style={{ backgroundColor: done ? theme.primary : theme.muted }}>
                  <Text
                    className="text-[10px] font-bold"
                    style={{ color: done ? theme.primaryForeground : theme.textSecondary }}>
                    {index + 1}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View
          className="mt-3 flex-row flex-wrap items-center justify-between gap-2 border-t pt-3"
          style={{ borderColor: theme.border }}>
          <View className="flex-row flex-wrap items-center gap-1">
            <Clock3 color={theme.primary} size={14} />
            <Text className="text-xs text-muted-foreground">
              {order.deliverySlot === 'Within 24 hours' ? 'Deliver by ' : 'Scheduled '}
              <Text className="font-semibold">
                {order.deliverySlot === 'Within 24 hours'
                  ? formatDeliveryDeadline(order.deliveryDate)
                  : order.deliverySlot}
              </Text>
            </Text>
          </View>
          <Text className="text-xs text-muted-foreground">
            {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · {formatPrice(order.total)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function RepeatOrderCard({
  order,
  accountId,
}: {
  order: CustomerOrder;
  accountId: string;
}) {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const reorder = useMutation({
    mutationFn: () => customerApi.reorder(order.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart(accountId) });
    },
  });
  const previewItems = order.items.slice(0, 4);
  const remainingCount = order.items.length - previewItems.length;

  return (
    <View className="gap-3 rounded-2xl border p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
      <View className="gap-1.5">
        <View className="flex-row flex-wrap items-center gap-2">
          <View className="flex-row items-center gap-1 rounded-full px-2.5 py-1" style={{ backgroundColor: theme.accent }}>
            <Sparkles color={theme.primary} size={12} />
            <Text className="text-xs font-bold" style={{ color: theme.primaryText }}>Weekly &amp; Monthly Staples</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <CalendarDays color={theme.textSecondary} size={12} />
            <Text className="text-[11px] text-muted-foreground">
              Last ordered {formatDate(order.deliveryDate, { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>
        <Text className="font-display text-base font-bold">
          Repeat Your Basket ({order.items.length} items)
        </Text>
        <Text className="text-xs text-muted-foreground">
          Quickly re-stock your recurring groceries with 1 tap.
        </Text>
        <View className="flex-row items-center gap-1.5 pt-1">
          {previewItems.map((item, index) => (
            <View
              key={`${item.productId}-${index}`}
              className="relative h-8 w-8 items-center justify-center overflow-hidden rounded-lg border"
              style={{ backgroundColor: theme.accent, borderColor: theme.border }}>
              {item.image ? (
                <Image
                  accessibilityLabel={item.name}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={{ uri: item.image }}
                  style={{ width: '100%', height: '100%' }}
                  transition={150}
                />
              ) : (
                <ShoppingBag color={theme.textSecondary} size={16} />
              )}
            </View>
          ))}
          {remainingCount > 0 ? (
            <View
              className="h-8 w-8 items-center justify-center rounded-lg border"
              style={{ backgroundColor: theme.muted, borderColor: theme.border }}>
              <Text className="text-[10px] font-bold text-muted-foreground">+{remainingCount}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: reorder.isPending }}
        className="min-h-11 self-start flex-row items-center justify-center gap-2 rounded-xl px-5"
        disabled={reorder.isPending}
        onPress={() => reorder.mutate()}
        style={{ backgroundColor: theme.primary }}>
        <RotateCcw color={theme.primaryForeground} size={15} />
        <Text className="text-xs font-bold" style={{ color: theme.primaryForeground }}>
          {reorder.isPending ? 'Restocking Cart...' : `Reorder ${order.items.length} Items`}
        </Text>
      </Pressable>
      {reorder.isError ? (
        <Text accessibilityRole="alert" className="text-xs text-alert-text">
          {reorder.error instanceof Error ? reorder.error.message : 'Unable to reorder these items.'}
        </Text>
      ) : null}
    </View>
  );
}

export function HomeOrderWidgets({
  orders,
  accountId,
  loading,
  error,
  onRetry,
}: {
  orders?: CustomerOrder[];
  accountId: string | null;
  loading: boolean;
  error?: string;
  onRetry: () => void;
}) {
  const theme = useTheme();
  if (!accountId || loading) return null;

  const activeOrder = orders?.find(
    (order) => order.status !== 'delivered' && order.status !== 'cancelled',
  );
  const pastOrder = orders?.find(
    (order) => order.status === 'delivered' && order.items.length > 0,
  );

  return (
    <View className="gap-5">
      {error ? (
        <View
          className="flex-row items-center justify-between gap-3 rounded-xl border p-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
          <Text accessibilityRole="alert" className="flex-1 text-xs text-muted-foreground">
            Unable to load your order updates.
          </Text>
          <Pressable accessibilityRole="button" className="min-h-11 justify-center px-2" onPress={onRetry}>
            <Text className="text-xs font-bold text-primary">Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {activeOrder ? <ActiveOrderTracker order={activeOrder} /> : null}
      {pastOrder ? <RepeatOrderCard order={pastOrder} accountId={accountId} /> : null}
    </View>
  );
}
