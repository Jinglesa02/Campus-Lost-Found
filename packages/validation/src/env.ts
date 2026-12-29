import { z } from 'zod';

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default('Campus Lost & Found'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().or(z.literal('')),
});

export const serverEnvSchema = publicEnvSchema.extend({
  ALLOWED_EMAIL_DOMAINS: z
    .string()
    .default('*.edu,*.edu.in,*.ac.in,*.ac.uk,*.edu.au,campus.edu,university.edu'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal('')),
  SUPABASE_STORAGE_BUCKET: z.string().default('item-images'),
  RESEND_API_KEY: z.string().optional().or(z.literal('')),
  EMAIL_FROM_ADDRESS: z.string().optional().or(z.literal('')),
  APP_SIGNING_SECRET: z.string().optional().or(z.literal('')),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;
