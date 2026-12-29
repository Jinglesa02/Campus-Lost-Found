import { z } from 'zod';

export const uuidSchema = z.string().uuid('Must be a valid UUID');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export const safeEmailSchema = z.string().trim().toLowerCase().email('Enter a valid email address');

export function isEmailDomainAllowed(
  email: string,
  allowedDomains: readonly string[],
): boolean {
  const normalizedDomains = allowedDomains.map((d) => d.trim().toLowerCase()).filter(Boolean);
  if (normalizedDomains.length === 0) return true;

  const domain = email.split('@')[1]?.trim().toLowerCase();
  if (!domain) return false;

  return normalizedDomains.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern.startsWith('*.')) {
      const suffix = pattern.slice(1); // e.g. ".edu.in"
      return domain.endsWith(suffix) && domain.length > suffix.length;
    }
    if (pattern.startsWith('.')) {
      return domain.endsWith(pattern) && domain.length > pattern.length;
    }
    return domain === pattern;
  });
}

export function createAllowedDomainEmailSchema(allowedDomains: readonly string[]) {
  const normalizedDomains = allowedDomains.map((d) => d.trim().toLowerCase()).filter(Boolean);

  return safeEmailSchema.refine(
    (email) => isEmailDomainAllowed(email, normalizedDomains),
    {
      message: `Please use an approved college or university email (${normalizedDomains.join(', ')})`,
    },
  );
}

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format');
