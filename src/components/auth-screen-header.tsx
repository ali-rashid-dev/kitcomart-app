import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type AuthScreenHeaderProps = {
  title: string;
  subtitle: string;
};

export function AuthScreenHeader({ title, subtitle }: AuthScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <Image
        accessibilityLabel="Kitcomart"
        contentFit="contain"
        source={require('@/assets/images/kitcomart-logo.png')}
        style={styles.logo}
      />
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.subtitle}>
        {subtitle}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    marginBottom: Spacing.five,
  },
  logo: {
    width: 184,
    height: 66,
    marginBottom: Spacing.two,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
  },
});
