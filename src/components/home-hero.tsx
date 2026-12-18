import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';

export function HomeHero() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const titleSize = Math.min(35.2, Math.max(25.6, width * 0.07));
  return (
    <LinearGradient
      colors={['#2D4A3E', '#3F6B55', '#6FA383']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="min-h-[200px] justify-end overflow-hidden rounded-2xl border py-5 pl-5"
      style={{ borderWidth: 1.5, borderColor: 'rgba(111, 163, 131, 0.45)' }}>
      <Svg
        pointerEvents="none"
        aria-hidden
        style={{ position: 'absolute', top: '22%', left: 0 }}
        width="100%"
        height={110}>
        <SvgText
          x={-6}
          y={92}
          fontFamily="Fraunces"
          fontSize={Math.min(128, Math.max(72, width * 0.28))}
          fontWeight="700"
          letterSpacing={-2}
          fill="none"
          stroke={theme.onBrand}
          strokeOpacity={0.14}
          strokeWidth={1}>
          kitcomart
        </SvgText>
      </Svg>

      <View className="z-10 w-[36%] gap-3">
        <View>
          <Text className="font-display font-bold leading-[1.05]" style={{ color: '#FFFFFF', fontSize: titleSize }}>
            Ghar Ka Har
          </Text>
          <Text className="font-display font-bold leading-[1.05]" style={{ fontSize: titleSize }}>
            <Text style={{ color: '#A8D5B8' }}>Zaroori</Text>
            <Text style={{ color: '#FFFFFF' }}> Saaman.</Text>
          </Text>
        </View>

        <Button
          onPress={() => router.push('/(tabs)/explore')}
          className="min-h-11 self-start rounded-xl px-4"
          style={{
            backgroundColor: '#D96C3F',
            shadowColor: '#D96C3F',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.28,
            shadowRadius: 10,
            elevation: 6,
          }}>
          <Text className="text-xs font-bold" style={{ color: '#FFFFFF' }}>Shop Now</Text>
          <ArrowRight color="#FFFFFF" size={15} />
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