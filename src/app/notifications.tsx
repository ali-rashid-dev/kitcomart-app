import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { customerApi, type AppNotification } from '@/lib/api';
import { useAuth } from '@/features/auth/use-auth';
import { queryKeys } from '@/services/query-client';

export default function NotificationsScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const accountId = user?.id ?? null;
  const query = useQuery({
    queryKey: queryKeys.notifications(accountId),
    queryFn: ({ signal }) => customerApi.notifications(signal).then((result) => result.data),
    enabled: Boolean(accountId),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => customerApi.markNotificationRead(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.notifications(accountId) }),
  });

  const markAll = useMutation({
    mutationFn: () => customerApi.markAllNotificationsRead(),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.notifications(accountId) }),
  });

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <FlatList
          data={query.data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerClassName="px-5 pb-10 pt-5"
          contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={theme.primary} />}
          ListHeaderComponent={
            <View className="mb-5 gap-3">
              <Pressable accessibilityRole="button" onPress={() => router.replace('/(tabs)/account')} className="min-h-11 self-start flex-row items-center gap-1">
                <MaterialCommunityIcons name="chevron-left" size={22} color={theme.secondary} />
                <ThemedText className="font-bold" style={{ color: theme.secondary }}>Back to account</ThemedText>
              </Pressable>
              <View className="flex-row items-end justify-between gap-3">
                <View>
                  <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primaryText }}>UPDATES</ThemedText>
                  <ThemedText type="subtitle" className="mt-1 text-[29px] leading-[37px]">Notifications</ThemedText>
                </View>
                <Pressable accessibilityRole="button" disabled={markAll.isPending} onPress={() => markAll.mutate()} className="min-h-11 justify-center">
                  <ThemedText className="font-bold" style={{ color: theme.primaryText }}>
                    {markAll.isPending ? 'Marking...' : 'Mark all read'}
                  </ThemedText>
                </Pressable>
              </View>
              {markAll.isError ? (
                <View className="flex-row items-center justify-between gap-3 rounded-xl border p-3" style={{ borderColor: theme.destructive }}>
                  <ThemedText accessibilityRole="alert" className="flex-1 text-sm" style={{ color: theme.alertText }}>
                    {markAll.error instanceof Error ? markAll.error.message : 'Unable to mark notifications read.'}
                  </ThemedText>
                  <Pressable accessibilityRole="button" onPress={() => markAll.mutate()} className="min-h-11 justify-center px-2">
                    <ThemedText className="font-bold" style={{ color: theme.primaryText }}>Retry</ThemedText>
                  </Pressable>
                </View>
              ) : null}
              {markRead.isError ? (
                <View className="flex-row items-center justify-between gap-3 rounded-xl border p-3" style={{ borderColor: theme.destructive }}>
                  <ThemedText accessibilityRole="alert" className="flex-1 text-sm" style={{ color: theme.alertText }}>
                    {markRead.error instanceof Error ? markRead.error.message : 'Unable to mark the notification read.'}
                  </ThemedText>
                  <Pressable accessibilityRole="button" onPress={() => markRead.mutate(markRead.variables)} className="min-h-11 justify-center px-2">
                    <ThemedText className="font-bold" style={{ color: theme.primaryText }}>Retry</ThemedText>
                  </Pressable>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            query.isPending ? (
              <View className="h-40 rounded-2xl border" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }} />
            ) : query.isError ? (
              <View className="items-center gap-3 rounded-2xl border p-6" style={{ borderColor: theme.destructive, backgroundColor: theme.backgroundElement }}>
                <ThemedText className="text-center font-bold">Could not load notifications</ThemedText>
                <Pressable onPress={() => void query.refetch()} className="min-h-11 justify-center rounded-xl px-5" style={{ backgroundColor: theme.primary }}>
                  <ThemedText className="font-bold" style={{ color: theme.primaryForeground }}>Retry</ThemedText>
                </Pressable>
              </View>
            ) : (
              <View className="items-center gap-3 rounded-2xl border px-6 py-12" style={{ backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }}>
                <View className="h-14 w-14 items-center justify-center rounded-xl" style={{ backgroundColor: theme.accent }}>
                  <MaterialCommunityIcons name="bell-outline" size={28} color={theme.primary} />
                </View>
                <ThemedText className="font-display text-2xl">No notifications</ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center">You&apos;re all caught up.</ThemedText>
              </View>
            )
          }
          renderItem={({ item }: { item: AppNotification }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (!item.read) markRead.mutate(item.id);
                if (item.orderId) router.push({ pathname: '/order/[id]', params: { id: item.orderId } });
              }}
              className="mb-3 rounded-2xl border p-4"
              style={{ backgroundColor: item.read ? theme.backgroundElement : theme.accent, borderColor: theme.backgroundSelected }}>
              <View className="flex-row items-start gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: theme.backgroundElement }}>
                  <MaterialCommunityIcons
                    name={item.kind === 'promotion' ? 'tag-outline' : 'package-variant'}
                    size={18}
                    color={item.read ? theme.textSecondary : theme.primary}
                  />
                </View>
                <View className="flex-1 gap-1">
                  <ThemedText className="font-bold">{item.title}</ThemedText>
                  <ThemedText themeColor="textSecondary" className="text-sm leading-5">{item.body}</ThemedText>
                </View>
              </View>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}
