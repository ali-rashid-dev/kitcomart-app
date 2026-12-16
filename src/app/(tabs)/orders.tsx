import { View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

export default function OrdersScreen() {
  const theme = useTheme();

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1">
        <View className="flex-1 justify-center gap-4 px-8">
          <View className="mb-1 h-[60px] w-[60px] items-center justify-center rounded-full" style={{ backgroundColor: theme.accent }}>
            <MaterialCommunityIcons name="receipt-text-outline" size={28} color={theme.secondary} />
          </View>
          <ThemedText className="text-[11px] font-bold tracking-[1.4px]" style={{ color: theme.primary }}>YOUR ORDERS</ThemedText>
          <ThemedText type="subtitle" className="text-[32px] leading-[38px]">
            Nothing here yet
          </ThemedText>
          <ThemedText themeColor="textSecondary" className="leading-[22px]">
            Your past orders and delivery updates will appear here.
          </ThemedText>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}
