import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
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
    <View className="min-h-[42px] flex-row items-center rounded-xl border" style={{ borderColor: theme.backgroundSelected }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label} quantity`}
        accessibilityState={{ disabled: disabled || value <= min }}
        disabled={disabled || value <= min}
        onPress={() => onChange(value - 1)}
        className="h-10 w-10 items-center justify-center">
        <MaterialCommunityIcons color={theme.text} name="minus" size={18} />
      </Pressable>
      <View accessibilityLiveRegion="polite" className="min-w-9 flex-1 flex-row items-center justify-center gap-1">
        <MaterialCommunityIcons color={theme.secondary} name="basket-outline" size={15} />
        <ThemedText accessibilityLabel={`${value} items`} className="text-sm font-bold">{value}</ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label} quantity`}
        accessibilityState={{ disabled: disabled || value >= max }}
        disabled={disabled || value >= max}
        onPress={() => onChange(value + 1)}
        className="h-10 w-10 items-center justify-center">
        <MaterialCommunityIcons color={theme.text} name="plus" size={18} />
      </Pressable>
    </View>
  );
}
