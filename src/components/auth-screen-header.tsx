import { Image } from 'expo-image';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

type AuthScreenHeaderProps = {
  title: string;
  subtitle: string;
};

export function AuthScreenHeader({ title, subtitle }: AuthScreenHeaderProps) {
  return (
    <View className="mb-8 gap-2">
      <Image
        accessibilityLabel="Kitcomart"
        contentFit="contain"
        source={require('@/assets/images/kitcomart-logo.png')}
        className="mb-2 h-[66px] w-[184px]"
      />
      <ThemedText type="subtitle" className="text-[32px] leading-[38px]">
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" className="text-[15px] leading-[23px]">
        {subtitle}
      </ThemedText>
    </View>
  );
}
