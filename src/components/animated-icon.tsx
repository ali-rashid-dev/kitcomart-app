import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

const SPLASH_HOLD_DURATION_MS = 2000;

type SplashOverlayProps = {
  isReady: boolean;
};

export function AnimatedSplashOverlay({ isReady }: SplashOverlayProps) {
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
      style={styles.splashOverlay}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Animated.View entering={ZoomIn.duration(650)} style={styles.brandBlock}>
            <Image
              accessibilityLabel="Kitcomart"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-logo.png')}
              style={styles.brandLogo}
            />
            <ThemedText style={styles.tagline}>Your Everyday Essentials, Delivered.</ThemedText>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(180).duration(650)} style={styles.illustrationFrame}>
            <Image
              accessibilityLabel="A shopper carrying a bag of grocery essentials"
              contentFit="contain"
              source={require('@/assets/images/kitcomart-hero.png')}
              style={styles.illustration}
            />
          </Animated.View>

          <View style={styles.loading}>
            <ActivityIndicator color="#D96C3F" size="small" />
            <ThemedText style={styles.loadingText}>Preparing your market</ThemedText>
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
      style={styles.icon}
    />
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 240,
    height: 84,
  },
  safeArea: {
    flex: 1,
    width: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 24,
  },
  brandBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    zIndex: 1,
  },
  brandLogo: {
    width: '84%',
    height: 86,
  },
  tagline: {
    color: '#2B2420',
    fontFamily: 'Manrope',
    fontSize: 15,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  illustrationFrame: {
    flex: 1,
    width: '100%',
    maxHeight: 420,
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  loading: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 8,
  },
  loadingText: {
    color: '#7A6F63',
    fontFamily: 'Manrope',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FAF6F0',
    zIndex: 1000,
  },
});
