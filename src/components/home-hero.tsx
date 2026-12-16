import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';

export function HomeHero() {
  return (
    <LinearGradient
      colors={['#2F5443', '#3F6B54', '#6E9F7F']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}>
      <Svg
        pointerEvents="none"
        accessibilityElementsHidden
        style={styles.wordmark}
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

      <View style={styles.heroCopy}>
        <View>
          <ThemedText style={styles.heroTitle} numberOfLines={1}>
            Ghar Ka Har
          </ThemedText>
          <ThemedText style={[styles.heroTitle, styles.heroAccent]} numberOfLines={1}>
            Zaroori
          </ThemedText>
          <ThemedText style={styles.heroTitle} numberOfLines={1}>
            Saaman.
          </ThemedText>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(tabs)/explore')}
          style={({ pressed }) => [styles.shopButton, pressed && styles.pressed]}>
          <ThemedText style={styles.shopButtonText}>Shop Now</ThemedText>
          <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
        </Pressable>
      </View>

      <Image
        accessibilityLabel="Kitcomart shopper with groceries"
        contentFit="contain"
        contentPosition="bottom right"
        source={require('@/assets/images/kitcomart-hero.webp')}
        style={styles.heroImage}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 190,
    overflow: 'hidden',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 16,
    paddingLeft: 16,
  },
  wordmark: {
    position: 'absolute',
    top: '30%',
    left: 0,
  },
  heroCopy: {
    width: '60%',
    gap: 14,
    zIndex: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontFamily: 'Fraunces',
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '700',
  },
  heroAccent: {
    color: '#A8D4B8',
  },
  shopButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    borderRadius: 12,
    paddingHorizontal: 18,
    backgroundColor: '#D96C3F',
    shadowColor: '#D96C3F',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  heroImage: {
    position: 'absolute',
    width: '48%',
    height: '100%',
    right: 0,
    bottom: 0,
  },
  pressed: {
    opacity: 0.78,
  },
});