import { z } from 'zod';

import { authClient } from '@/lib/auth-client';

export const signupSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter your full name.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

export async function signupUser(data: Pick<SignupFormValues, 'name' | 'email' | 'password'>) {
  const { data: result, error } = await authClient.signUp.email(data);

  if (error) {
    throw new Error(error.message);
  }

  return result;
}
