import { z } from 'zod';

export const SignInSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.'),
});

export const SignUpSchema = SignInSchema.extend({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(24, 'Username must be at most 24 characters.')
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Username may only contain letters, numbers, underscores, and hyphens.'
    ),
});

export const AuthUserSchema = z.object({
  uid: z.string().min(1),
  email: z.string().email().nullable(),
  displayName: z.string().nullable(),
});

export type SignInPayload = z.infer<typeof SignInSchema>;
export type SignUpPayload = z.infer<typeof SignUpSchema>;
export type AuthUser = z.infer<typeof AuthUserSchema>;

export type AuthFieldErrors = Partial<
  Record<'username' | 'email' | 'password', string>
>;
