import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';

export function HomeHero() {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const [cardWidth, setCardWidth] = useState(screenWidth - 32);

  const titleSize = cardWidth * 0.066;
  const lineHeight = titleSize * 1.08;
  const watermarkSize = cardWidth * 0.34;
  const btnHeight = cardWidth * 0.098;
  const btnTextSize = cardWidth * 0.036;

  return (
    <View
      onLayout={(e) => setCardWidth(e.nativeEvent.layout.width)}
      style={{
        aspectRatio: 643 / 360,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(111, 163, 131, 0.45)',
        overflow: 'hidden',
      }}>
      <LinearGradient
        colors={['#2D4A3E', '#3F6B55', '#6FA383']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}>
        {/* Outlined watermark */}
        <Svg
          pointerEvents="none"
          aria-hidden
          style={{ position: 'absolute', top: '25%', left: 0 }}
          width="100%"
          height={watermarkSize}>
          <SvgText
            x={-watermarkSize * 0.7}
            y={watermarkSize * 0.8}
            fontFamily="Fraunces"
            fontSize={watermarkSize}
            fontWeight="700"
            letterSpacing={-2}
            fill="none"
            stroke={theme.onBrand}
            strokeOpacity={0.14}
            strokeWidth={1}>
            kitcomart
          </SvgText>
        </Svg>

        {/* Text block */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: cardWidth * 0.062,
            justifyContent: 'center',
            gap: cardWidth * 0.035,
            zIndex: 10,
          }}>
          <View>
            <Text
              numberOfLines={1}
              className="font-display font-bold"
              style={{ color: '#FFFFFF', fontSize: titleSize, lineHeight }}>
              Ghar Ka Har
            </Text>
            <Text
              numberOfLines={1}
              className="font-display font-bold"
              style={{ color: '#A8D5B8', fontSize: titleSize, lineHeight }}>
              Zaroori
            </Text>
            <Text
              numberOfLines={1}
              className="font-display font-bold"
              style={{ color: '#FFFFFF', fontSize: titleSize, lineHeight }}>
              Saaman.
            </Text>
          </View>

          <Button
            onPress={() => router.push('/(tabs)/explore')}
            className="self-start rounded-2xl"
            style={{
              height: btnHeight,
              paddingHorizontal: cardWidth * 0.045,
              gap: 8,
              backgroundColor: '#D96C3F',
              shadowColor: '#D96C3F',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.28,
              shadowRadius: 10,
              elevation: 6,
            }}>
            <Text className="font-bold" style={{ color: '#FFFFFF', fontSize: btnTextSize }}>
              Shop Now
            </Text>
            <ArrowRight color="#FFFFFF" size={btnTextSize + 2} />
          </Button>
        </View>

        <Image
          accessibilityLabel="Kitcomart shopper with groceries"
          contentFit="contain"
          contentPosition="bottom right"
          source={require('@/assets/images/kitcomart-hero.webp')}
          style={{ position: 'absolute', width: '56%', height: '100%', right: 0, bottom: 0 }}
        />
      </LinearGradient>
    </View>
  );
}