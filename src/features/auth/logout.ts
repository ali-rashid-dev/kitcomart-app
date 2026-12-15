import { authClient } from '@/lib/auth-client';
import { cartStore } from '@/services/cart';

export async function logoutUser() {
  const { error } = await authClient.signOut();

  if (error) {
    throw new Error(error.message);
  }

  cartStore.setAccount(null);
}
