import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';

export function HomeHero() {
  return (
    <LinearGradient
      colors={['#2F5443', '#3F6B54', '#6E9F7F']}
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
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1}>
          kitcomart
        </SvgText>
      </Svg>

      <View className="z-10 w-3/5 gap-[14px]">
        <View>
          <ThemedText className="font-display text-2xl font-bold leading-7 text-white" numberOfLines={1}>
            Ghar Ka Har
          </ThemedText>
          <ThemedText className="font-display text-2xl font-bold leading-7 text-[#A8D4B8]" numberOfLines={1}>
            Zaroori
          </ThemedText>
          <ThemedText className="font-display text-2xl font-bold leading-7 text-white" numberOfLines={1}>
            Saaman.
          </ThemedText>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(tabs)/explore')}
          className="h-10 flex-row items-center gap-2 self-start rounded-xl bg-[#D96C3F] px-[18px] shadow-lg"
          style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}>
          <ThemedText className="text-[13px] font-bold text-white">Shop Now</ThemedText>
          <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
        </Pressable>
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