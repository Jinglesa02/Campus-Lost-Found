import { z } from 'zod';

export const uuidSchema = z.string().uuid('Must be a valid UUID');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export const safeEmailSchema = z.string().trim().toLowerCase().email('Enter a valid email address');

export function createAllowedDomainEmailSchema(allowedDomains: readonly string[]) {
  const normalizedDomains = allowedDomains.map((d) => d.trim().toLowerCase()).filter(Boolean);

  return safeEmailSchema.refine(
    (email) => {
      if (normalizedDomains.length === 0) return true;
      const domain = email.split('@')[1]?.toLowerCase();
      return domain ? normalizedDomains.includes(domain) : false;
    },
    {
      message: `Please use an approved campus email domain (${normalizedDomains.join(', ')})`,
    },
  );
}

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format');
