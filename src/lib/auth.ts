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

export async function requestPasswordReset(email: string) {
  const { data, error } = await authClient.requestPasswordReset({
    email,
    redirectTo: 'kitcomart://reset-password',
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function resetPassword(input: { token: string; newPassword: string }) {
  const { data, error } = await authClient.resetPassword(input);

  if (error) {
    throw new Error(error.message);
  }

  return data;
}