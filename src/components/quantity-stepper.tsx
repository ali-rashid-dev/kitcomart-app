import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  label = 'Quantity',
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { borderColor: theme.backgroundSelected }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label} quantity`}
        accessibilityState={{ disabled: disabled || value <= min }}
        disabled={disabled || value <= min}
        onPress={() => onChange(value - 1)}
        style={styles.control}>
        <MaterialCommunityIcons color={theme.text} name="minus" size={18} />
      </Pressable>
      <View accessibilityLiveRegion="polite" style={styles.valueContainer}>
        <MaterialCommunityIcons color={theme.secondary} name="basket-outline" size={15} />
        <ThemedText accessibilityLabel={`${value} items`} style={styles.valueText}>{value}</ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label} quantity`}
        accessibilityState={{ disabled: disabled || value >= max }}
        disabled={disabled || value >= max}
        onPress={() => onChange(value + 1)}
        style={styles.control}>
        <MaterialCommunityIcons color={theme.text} name="plus" size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
  },
  control: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueContainer: {
    minWidth: 36,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
  },
  valueText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
