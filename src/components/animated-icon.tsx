import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const SPLASH_HOLD_DURATION_MS = 700;

type SplashOverlayProps = {
  isReady: boolean;
};

export function AnimatedSplashOverlay({ isReady }: SplashOverlayProps) {
  const theme = useTheme();
  const nativeSplashHidden = useRef(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!isReady) return;
    const timeout = setTimeout(() => setVisible(false), SPLASH_HOLD_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [isReady]);

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(350)}
      exiting={FadeOut.duration(420)}
      onLayout={() => {
        if (nativeSplashHidden.current) return;
        nativeSplashHidden.current = true;
        void SplashScreen.hideAsync().catch((error: unknown) => {
          console.warn('Unable to hide the native splash screen.', error);
        });
      }}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 1000,
        backgroundColor: theme.background,
      }}>
      <SafeAreaView className="w-full flex-1">
        <View className="w-full max-w-[520px] flex-1 items-center justify-between self-center px-7 pb-6 pt-7">
          <Animated.View
            entering={ZoomIn.duration(650)}
            style={{ zIndex: 10, width: '100%', alignItems: 'center', gap: 12 }}>
            <Image
              accessibilityLabel="Kitcomart"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-logo.png')}
              style={{ width: '84%', height: 86 }}
            />
            <ThemedText className="text-center font-sans text-[15px] tracking-[0.2px]">Your Everyday Essentials, Delivered.</ThemedText>
          </Animated.View>

          <Animated.View
            entering={FadeIn.delay(180).duration(650)}
            style={{
              marginVertical: 8,
              minHeight: 220,
              width: '100%',
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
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

export function AnimatedIcon() {
  return (
    <Image
      accessibilityLabel="Kitcomart"
      contentFit="contain"
      source={require('@/assets/images/kitcomart-logo.png')}
      style={{ width: 240, height: 84 }}
    />
  );
}
