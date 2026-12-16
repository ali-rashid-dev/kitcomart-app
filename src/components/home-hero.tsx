import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';

export function HomeHero() {
  const theme = useTheme();
  return (
    <LinearGradient
      colors={[theme.heroBackground, theme.heroBackground, theme.heroBackground]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="min-h-[190px] justify-center overflow-hidden rounded-2xl py-4 pl-4">
      <Svg
        pointerEvents="none"
        accessibilityElementsHidden
        style={{ position: 'absolute', top: '30%', left: 0 }}
        width="100%"
        height={90}>
        <SvgText
          x={-6}
          y={72}
          fontFamily="Fraunces"
          fontSize={80}
          fontWeight="700"
          letterSpacing={-2}
          fill="none"
          stroke={theme.onBrand}
          strokeOpacity={0.14}
          strokeWidth={1}>
          kitcomart
        </SvgText>
      </Svg>

      <View className="z-10 w-3/5 gap-[14px]">
        <View>
          <Text className="font-display text-2xl font-bold leading-7 text-secondary-foreground" numberOfLines={1}>
            Ghar Ka Har
          </Text>
          <Text className="font-display text-2xl font-bold leading-7" style={{ color: theme.secondaryForeground }} numberOfLines={1}>
            Zaroori
          </Text>
          <Text className="font-display text-2xl font-bold leading-7 text-secondary-foreground" numberOfLines={1}>
            Saaman.
          </Text>
        </View>

        <Button
          onPress={() => router.push('/(tabs)/explore')}
          className="h-10 self-start rounded-xl bg-primary px-[18px] shadow-lg">
          <Text className="text-[13px] font-bold text-primary-foreground">Shop Now</Text>
          <ArrowRight color={theme.primaryForeground} size={15} />
        </Button>
      </View>

      <Image
        accessibilityLabel="Kitcomart shopper with groceries"
        contentFit="contain"
        contentPosition="bottom right"
        source={require('@/assets/images/kitcomart-hero.webp')}
        style={{ position: 'absolute', width: '48%', height: '100%', right: 0, bottom: 0 }}
      />
    </LinearGradient>
  );
}