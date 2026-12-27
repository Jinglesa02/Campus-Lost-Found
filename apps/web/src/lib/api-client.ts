import type { ApiResponse, PaginatedResult } from '@campus/types';

/**
 * Shared typed REST API client targeting Next.js Route Handlers (/api/v1/*).
 * Reusable by both web TanStack Query hooks and Release 3 mobile app.
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !payload.ok) {
    const message = payload.ok ? `Request failed (${res.status})` : payload.error.message;
    throw new Error(message);
  }
  return payload.data;
}

export const campusApi = {
  getMeta: () =>
    apiFetch<{ categories: unknown[]; locations: unknown[]; departments: unknown[] }>(
      '/api/v1/meta',
    ),
  listItems: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
    return apiFetch<PaginatedResult<Record<string, unknown>>>(`/api/v1/items${qs}`);
  },
  getItem: (id: string) => apiFetch<Record<string, unknown>>(`/api/v1/items/${id}`),
  getMyClaims: () => apiFetch<Record<string, unknown>[]>('/api/v1/claims'),
  submitClaim: (body: { itemId: string; ownershipProof: string; additionalInfo?: string }) =>
    apiFetch('/api/v1/claims', { method: 'POST', body: JSON.stringify(body) }),
  getNotifications: () => apiFetch<Record<string, unknown>[]>('/api/v1/notifications'),
  markAllNotificationsRead: () =>
    apiFetch('/api/v1/notifications', { method: 'PATCH', body: JSON.stringify({ markAll: true }) }),
  getAdminAnalytics: (from?: string, to?: string) => {
    const qs = from && to ? `?from=${from}&to=${to}` : '';
    return apiFetch<Record<string, unknown>>(`/api/v1/admin/analytics${qs}`);
  },
};
