import { authClient } from './auth-client';
import { googleLogin } from '@/features/auth/google-login';

export function signUpWithEmail(input: { name: string; email: string; password: string }) {
  return authClient.signUp.email(input);
}

export function signInWithEmail(input: { email: string; password: string }) {
  return authClient.signIn.email(input);
}

export function signInWithGoogle() {
  return googleLogin();
}

export function getSession() {
  return authClient.getSession();
}

export function renewSession() {
  return authClient.getSession({ query: { disableCookieCache: true } });
}

export function logout() {
  return authClient.signOut();
}

export function revokeAllSessions() {
  return authClient.revokeSessions();
}

export function requestPasswordReset(email: string) {
  return authClient.requestPasswordReset({
    email,
    redirectTo: new URL('/reset-password', process.env.EXPO_PUBLIC_API_URL!).toString(),
  });
}

export function resetPassword(input: { token: string; newPassword: string }) {
  return authClient.resetPassword(input);
}