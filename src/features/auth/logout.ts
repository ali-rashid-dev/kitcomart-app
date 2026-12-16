import { authClient } from '@/lib/auth-client';
import { queryClient } from '@/services/query-client';

export async function logoutUser() {
  const { error } = await authClient.signOut();

  if (error) {
    throw new Error(error.message);
  }

  await queryClient.cancelQueries({ queryKey: ['cart'] });
  queryClient.removeQueries({ queryKey: ['cart'] });
  await queryClient.cancelQueries({ queryKey: ['customer'] });
  queryClient.removeQueries({ queryKey: ['customer'] });
}
