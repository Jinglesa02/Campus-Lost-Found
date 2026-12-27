import type { ApiResponse, PaginatedResult } from '@campus/types';
import * as SecureStore from 'expo-secure-store';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';

const TOKEN_KEY = 'campus_lf_session_token';

export async function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearStoredToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

/**
 * Consumes the SINGLE Next.js REST API (/api/v1/*) with zero duplicated business logic.
 */
export async function mobileApiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getStoredToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !payload.ok) {
    throw new Error(payload.ok ? `Request failed (${res.status})` : payload.error.message);
  }
  return payload.data;
}

export function fetchPublicItems(type?: 'lost' | 'found', q?: string) {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (q) params.set('q', q);
  return mobileApiFetch<PaginatedResult<Record<string, unknown>>>(
    `/api/v1/items?${params.toString()}`,
  );
}
