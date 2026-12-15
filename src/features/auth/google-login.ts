import { Platform } from 'react-native';

import { authClient } from '@/lib/auth-client';

export async function googleLogin(): Promise<boolean> {
  if (Platform.OS === 'web') {
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: '/account',
    });

    if (error) {
      throw new Error(error.message);
    }

    return true;
  }

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  if (!webClientId) {
    throw new Error('Google sign-in is not configured: missing web OAuth client ID.');
  }

  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (Platform.OS === 'ios' && !iosClientId) {
    throw new Error('Google sign-in is not configured: missing iOS OAuth client ID.');
  }

  const { GoogleSignin } = await import('@react-native-google-signin/google-signin').catch(
    (error: unknown) => {
      if (error instanceof Error && error.message.includes('RNGoogleSignin')) {
        throw new Error(
          'Google Sign-In is not available in this app build. Rebuild and reinstall the development build, then restart Metro.',
        );
      }

      throw error;
    },
  );

  GoogleSignin.configure({
    webClientId,
    ...(iosClientId ? { iosClientId } : {}),
  });

  if (Platform.OS === 'android') {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  }

  const result = await GoogleSignin.signIn();
  if (result.type === 'cancelled') {
    return false;
  }

  const idToken = result.data.idToken;
  if (!idToken) {
    throw new Error('Google did not return an ID token. Check the OAuth client configuration.');
  }

  const { error } = await authClient.signIn.social({
    provider: 'google',
    idToken: { token: idToken },
  });

  if (error) {
    throw new Error(error.message);
  }

  return true;
}
