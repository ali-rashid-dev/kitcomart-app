import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn, Keyframe, Easing } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import classes from './animated-icon.module.css';
const DURATION = 300;
const SPLASH_HOLD_DURATION_MS = 2000;

type SplashOverlayProps = {
  isReady: boolean;
};

export function AnimatedSplashOverlay({ isReady }: SplashOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!isReady) return;
    const timeout = setTimeout(() => setVisible(false), SPLASH_HOLD_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [isReady]);

  if (!visible) return null;

  return (
    <Animated.View entering={FadeIn.duration(350)} exiting={FadeOut.duration(420)} style={styles.splashOverlay}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.splashContent}>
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
    <View style={styles.iconContainer}>
      <Animated.View entering={glowKeyframe.duration(60 * 1000 * 4)} style={styles.glow}>
        <Image style={styles.glow} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View style={styles.background} entering={keyframe.duration(DURATION)}>
        <div className={classes.expoLogoBackground} />
      </Animated.View>

      <Animated.View style={styles.imageContainer} entering={logoKeyframe.duration(DURATION)}>
        <Image style={styles.image} source={require('@/assets/images/expo-logo.png')} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FAF6F0',
    zIndex: 1000,
  },
  safeArea: {
    flex: 1,
    width: '100%',
  },
  splashContent: {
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
  container: {
    alignItems: 'center',
    width: '100%',
    zIndex: 1000,
    position: 'absolute',
    top: 128 / 2 + 138,
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    width: 201,
    height: 201,
    position: 'absolute',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 128,
    height: 128,
  },
  image: {
    position: 'absolute',
    width: 76,
    height: 71,
  },
  background: {
    width: 128,
    height: 128,
    position: 'absolute',
  },
});
