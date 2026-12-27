import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ApiErrorResponse, ApiSuccessResponse } from '@campus/types';

export function okJson<T>(data: T, status = 200, meta?: Record<string, unknown>) {
  const body: ApiSuccessResponse<T> = meta ? { ok: true, data, meta } : { ok: true, data };
  return NextResponse.json(body, { status });
}

export function errorJson(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  const body: ApiErrorResponse = {
    ok: false,
    error: fieldErrors ? { code, message, fieldErrors } : { code, message },
  };
  return NextResponse.json(body, { status });
}

export function supabaseUnconfiguredJson() {
  return errorJson(
    503,
    'SUPABASE_NOT_CONFIGURED',
    'Backend database is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to apps/web/.env.local.',
  );
}

/**
 * Centralized API error handler — never exposes internal stack traces to clients.
 */
export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_form';
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return errorJson(400, 'VALIDATION_ERROR', 'Please check the submitted fields.', fieldErrors);
  }
  console.error('[API_ERROR]', err instanceof Error ? err.message : 'Unknown error');
  return errorJson(500, 'INTERNAL_ERROR', 'An unexpected error occurred. Please try again later.');
}
