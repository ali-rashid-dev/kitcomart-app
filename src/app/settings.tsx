import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import type { ComponentProps } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { ThemeMode } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useThemeSettings } from '@/theme/theme-provider';

const choices: {
  mode: ThemeMode;
  label: string;
  detail: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
}[] = [
  { mode: 'system', label: 'System', detail: 'Follow your device appearance', icon: 'theme-light-dark' },
  { mode: 'light', label: 'Light', detail: 'Use the light Kitcomart palette', icon: 'white-balance-sunny' },
  { mode: 'dark', label: 'Dark', detail: 'Use the dark Kitcomart palette', icon: 'moon-waning-crescent' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { mode, resolvedTheme, setMode, error, saving } = useThemeSettings();

  return (
    <ThemedView className="flex-1">
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-5 px-5 pt-5"
          contentContainerStyle={{ width: '100%', maxWidth: 760, alignSelf: 'center', flexGrow: 1 }}
          keyboardShouldPersistTaps="handled">
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)/account');
            }}
            className="min-h-11 self-start flex-row items-center gap-1">
            <MaterialCommunityIcons name="chevron-left" size={22} color={theme.secondary} />
            <ThemedText className="font-bold" style={{ color: theme.secondary }}>Back</ThemedText>
          </Pressable>

          <View className="gap-1">
            <ThemedText className="text-[11px] font-bold tracking-[1.8px]" style={{ color: theme.primaryText }}>
              PREFERENCES
            </ThemedText>
            <ThemedText type="subtitle" className="text-[29px] leading-[37px]">Settings</ThemedText>
            <ThemedText themeColor="textSecondary">Choose how Kitcomart looks on this device.</ThemedText>
          </View>

          <View className="gap-3 rounded-2xl border p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
            <ThemedText className="font-display text-xl">Appearance</ThemedText>
            {choices.map((choice) => {
              const selected = mode === choice.mode;
              return (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  disabled={saving}
                  key={choice.mode}
                  onPress={() => void setMode(choice.mode).catch(() => undefined)}
                  className="min-h-[68px] flex-row items-center gap-3 rounded-xl border px-3"
                  style={{
                    backgroundColor: selected ? theme.background : theme.surface,
                    borderColor: selected ? theme.primary : theme.border,
                  }}>
                  <MaterialCommunityIcons
                    name={choice.icon}
                    size={21}
                    color={selected ? theme.primary : theme.textSecondary}
                  />
                  <View className="flex-1 gap-0.5">
                    <ThemedText className="font-bold">{choice.label}</ThemedText>
                    <ThemedText themeColor="textSecondary" className="text-xs">{choice.detail}</ThemedText>
                  </View>
                  {selected ? <MaterialCommunityIcons name="check-circle" size={20} color={theme.primary} /> : null}
                </Pressable>
              );
            })}
            <ThemedText themeColor="textSecondary" className="pt-1 text-xs">
              Currently using {resolvedTheme} appearance.
            </ThemedText>
            {error ? (
              <ThemedText accessibilityRole="alert" className="text-sm" style={{ color: theme.alertText }}>{error}</ThemedText>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
