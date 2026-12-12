import { z } from 'zod';

import { authClient } from '@/lib/auth-client';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export async function loginUser(email: string, password: string) {
  const { data, error } = await authClient.signIn.email({
    email,
    password,
    rememberMe: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
