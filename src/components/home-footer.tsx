import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Clock3, LockKeyhole, Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/hooks/use-theme';

function openWebRoute(path: string) {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!baseUrl) {
    console.warn('Unable to open the web page because the website URL is not configured.');
    return;
  }
  const url = new URL(path, baseUrl).toString();
  void Linking.openURL(url).catch((error: unknown) => {
    console.warn(`Unable to open ${path}.`, error);
  });
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" className="min-h-11 justify-center" onPress={onPress}>
      <Text className="text-xs font-medium text-muted-foreground">{label}</Text>
    </Pressable>
  );
}

export function HomeFooter() {
  const theme = useTheme();
  const trustBadges = [
    { title: 'New orders within 24 hours', text: 'Order anytime, day or night', Icon: Clock3 },
    { title: 'Faisalabad Coverage', text: 'Delivering across main hubs', Icon: Truck },
    { title: 'Guaranteed Quality', text: '100% Sealed & Inspected', Icon: ShieldCheck },
    { title: 'Free Delivery', text: 'On orders Rs. 3,000+', Icon: LockKeyhole },
  ];

  return (
    <View className="gap-6 border-t pt-5" style={{ borderColor: theme.border }}>
      <View className="flex-row flex-wrap gap-y-4">
        {trustBadges.map(({ title, text, Icon }) => (
          <View key={title} className="w-1/2 flex-row items-center gap-2 pr-2">
            <Icon color={theme.primary} size={19} />
            <View className="flex-1">
              <Text className="text-[11px] font-bold">{title}</Text>
              <Text className="text-[10px] text-muted-foreground">{text}</Text>
            </View>
          </View>
        ))}
      </View>

      <View className="gap-4">
        <View className="gap-2">
          <Image
            accessibilityLabel="Kitcomart"
            contentFit="contain"
            source={require('@/assets/images/kitcomart-logo.png')}
            style={{ width: 134, height: 48 }}
          />
          <Text className="text-xs leading-5 text-muted-foreground">
            Weekly and monthly grocery essentials, carefully packed and delivered across Faisalabad.
          </Text>
        </View>

        <View className="gap-3">
          <View>
            <Text className="text-xs font-bold uppercase tracking-wider">Navigation</Text>
            <FooterLink label="Home" onPress={() => router.replace('/(tabs)')} />
            <FooterLink label="Shop Products" onPress={() => router.push('/(tabs)/explore')} />
            <FooterLink label="About Us" onPress={() => openWebRoute('/about')} />
            <FooterLink label="Delivery Info" onPress={() => openWebRoute('/delivery-information')} />
            <FooterLink label="FAQs & Help" onPress={() => openWebRoute('/faqs')} />
          </View>
          <View>
            <Text className="text-xs font-bold uppercase tracking-wider">Customer Support</Text>
            <FooterLink label="Contact Us" onPress={() => openWebRoute('/contact')} />
            <FooterLink label="Track Order" onPress={() => router.push('/(tabs)/orders')} />
            <FooterLink label="Settings" onPress={() => router.push('/settings')} />
            <FooterLink label="Terms & Conditions" onPress={() => openWebRoute('/terms-and-conditions')} />
            <FooterLink label="Privacy Policy" onPress={() => openWebRoute('/privacy-policy')} />
          </View>
          <View className="gap-2">
            <Text className="text-xs font-bold uppercase tracking-wider">Contact &amp; Hub</Text>
            <Pressable
              accessibilityRole="link"
              className="min-h-11 flex-row items-center gap-2"
              onPress={() =>
                void Linking.openURL('https://maps.google.com/?q=Canal+Road+Hub+Faisalabad').catch(
                  (error: unknown) => console.warn('Unable to open the hub location.', error),
                )
              }>
              <MapPin color={theme.primary} size={16} />
              <Text className="text-xs text-muted-foreground">Canal Road Hub, Faisalabad</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              className="min-h-11 flex-row items-center gap-2"
              onPress={() =>
                void Linking.openURL('tel:+923001234567').catch((error: unknown) =>
                  console.warn('Unable to start a phone call.', error),
                )
              }>
              <Phone color={theme.primary} size={16} />
              <Text className="text-xs text-muted-foreground">+92 300 1234567</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              className="min-h-11 flex-row items-center gap-2"
              onPress={() =>
                void Linking.openURL('mailto:support@kitandco.pk').catch((error: unknown) =>
                  console.warn('Unable to open the email app.', error),
                )
              }>
              <Mail color={theme.primary} size={16} />
              <Text className="text-xs text-muted-foreground">support@kitandco.pk</Text>
            </Pressable>
          </View>
        </View>

        <View className="gap-1 border-t pt-4" style={{ borderColor: theme.border }}>
          <Text className="text-center text-[11px] text-muted-foreground">
            © {new Date().getFullYear()} KitcoMart. All rights reserved.
          </Text>
          <Text className="text-center text-[11px] text-muted-foreground">
            Targeting Grocery Delivery in Faisalabad, Punjab, Pakistan.
          </Text>
        </View>
      </View>
    </View>
  );
}
