import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn, Keyframe, Easing } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
const DURATION = 300;
const SPLASH_HOLD_DURATION_MS = 700;

type SplashOverlayProps = {
  isReady: boolean;
};

export function AnimatedSplashOverlay({ isReady }: SplashOverlayProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!isReady) return;
    const timeout = setTimeout(() => setVisible(false), SPLASH_HOLD_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [isReady]);

  if (!visible) return null;

  return (
    <Animated.View entering={FadeIn.duration(350)} exiting={FadeOut.duration(420)} className="absolute inset-0 z-[1000] bg-background">
      <SafeAreaView className="w-full flex-1">
        <View className="w-full max-w-[520px] flex-1 items-center justify-between self-center px-7 pb-6 pt-7">
          <Animated.View entering={ZoomIn.duration(650)} className="z-10 w-full items-center gap-3">
            <View className="items-center rounded-xl bg-surface px-4">
              <Image
                accessibilityLabel="Kitcomart"
                contentFit="contain"
                source={require('@/assets/images/kitcomart-logo.png')}
                style={{ width: 220, height: 86 }}
              />
            </View>
            <ThemedText className="text-center font-sans text-[15px] tracking-[0.2px]">Your Everyday Essentials, Delivered.</ThemedText>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(180).duration(650)} className="my-2 min-h-[220px] w-full flex-1 items-center justify-center">
            <Image
              accessibilityLabel="A shopper carrying a bag of grocery essentials"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-hero.webp')}
              style={{ width: '100%', height: '100%', maxHeight: 420 }}
            />
          </Animated.View>

          <View className="items-center gap-[10px] pb-2">
            <ActivityIndicator color={theme.primary} size="small" />
            <ThemedText className="font-sans text-xs tracking-[0.5px]" themeColor="textSecondary">Preparing your market</ThemedText>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0 }],
  },
  60: {
    transform: [{ scale: 1.2 }],
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(1.2),
  },
});

const logoKeyframe = new Keyframe({
  0: {
    opacity: 0,
  },
  60: {
    transform: [{ scale: 1.2 }],
    opacity: 0,
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(1.2),
  },
});

const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '-180deg' }, { scale: 0.8 }],
    opacity: 0,
  },
  [DURATION / 1000]: {
    transform: [{ rotateZ: '0deg' }, { scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.7),
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

export function AnimatedIcon() {
  return (
    <View className="h-32 w-32 items-center justify-center">
      <Animated.View entering={glowKeyframe.duration(60 * 1000 * 4)} style={{ width: 201, height: 201, position: 'absolute' }}>
        <Image style={{ width: 201, height: 201, position: 'absolute' }} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View className="absolute h-32 w-32" entering={keyframe.duration(DURATION)}>
        <div className="h-32 w-32 rounded-[40px] bg-hero-background" />
      </Animated.View>

      <Animated.View className="items-center justify-center" entering={logoKeyframe.duration(DURATION)}>
        <Image style={{ position: 'absolute', width: 76, height: 71 }} source={require('@/assets/images/expo-logo.png')} />
      </Animated.View>
    </View>
  );
}
