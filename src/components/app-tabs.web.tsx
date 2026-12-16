import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton icon="home-variant">Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon="storefront">Shop</TabButton>
          </TabTrigger>
          <TabTrigger name="orders" href="/orders" asChild>
            <TabButton icon="receipt">Order</TabButton>
          </TabTrigger>
          <TabTrigger name="account" href="/account" asChild>
            <TabButton icon="account-circle">Account</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  };

export function TabButton({ children, icon, isFocused, ...props }: TabButtonProps) {
  const theme = useTheme();

  return (
    <Pressable {...props} className="flex-1" style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <ThemedView
        type={isFocused ? 'accent' : 'backgroundElement'}
        className="w-full items-center gap-1 rounded-[10px] px-1 py-1">
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={isFocused ? theme.primary : theme.textSecondary}
        />
        <ThemedText type="small" themeColor={isFocused ? 'primary' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();

  return (
    <ThemedView
      {...props}
      type="backgroundElement"
      className="absolute bottom-0 left-0 right-0 z-10 w-full items-center justify-center border-t px-4 py-2"
      style={{ borderTopColor: theme.backgroundSelected }}>
      <ThemedView type="backgroundElement" className="w-full max-w-[800px] flex-row items-center justify-around">
        {props.children}
      </ThemedView>
    </ThemedView>
  );
}
