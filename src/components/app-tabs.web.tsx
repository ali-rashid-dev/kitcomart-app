import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { ClipboardList, Home, Store, UserRound, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton icon={Home}>Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon={Store}>Shop</TabButton>
          </TabTrigger>
          <TabTrigger name="orders" href="/orders" asChild>
            <TabButton icon={ClipboardList}>Order</TabButton>
          </TabTrigger>
          <TabTrigger name="account" href="/account" asChild>
            <TabButton icon={UserRound}>Account</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: LucideIcon;
  };

export function TabButton({ children, icon, isFocused, ...props }: TabButtonProps) {
  const Icon = icon;
  const theme = useTheme();

  return (
    <Pressable {...props} className="flex-1 active:opacity-70">
      <View
        className={`w-full items-center gap-1 rounded-xl px-1 py-2 ${
          isFocused ? 'bg-accent' : 'bg-background'
        }`}>
        <Icon color={isFocused ? theme.primary : theme.textSecondary} size={20} />
        <Text className={`text-xs ${isFocused ? 'font-bold text-primary-text' : 'text-muted-foreground'}`}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View
      {...props}
      className="dark absolute bottom-0 left-0 right-0 z-10 w-full items-center justify-center border-t border-border bg-background px-4 py-2">
      <View className="w-full max-w-[800px] flex-row items-center justify-around">
        {props.children}
      </View>
    </View>
  );
}
