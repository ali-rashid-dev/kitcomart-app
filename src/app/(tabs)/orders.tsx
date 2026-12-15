import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function OrdersScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={[styles.emptyIcon, { backgroundColor: theme.accent }]}>
            <MaterialCommunityIcons name="receipt-text-outline" size={28} color={theme.secondary} />
          </View>
          <ThemedText style={[styles.brand, { color: theme.primary }]}>YOUR ORDERS</ThemedText>
          <ThemedText type="subtitle" style={styles.title}>
            Nothing here yet
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            Your past orders and delivery updates will appear here.
          </ThemedText>
        </View>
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
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.five,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    marginBottom: Spacing.one,
  },
  brand: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  description: {
    lineHeight: 22,
  },
});
