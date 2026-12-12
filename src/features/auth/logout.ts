import { authClient } from '@/lib/auth-client';

export async function logoutUser() {
  const { error } = await authClient.signOut();

  if (error) {
    throw new Error(error.message);
  }
}
