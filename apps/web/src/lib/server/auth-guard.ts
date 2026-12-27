import 'server-only';
import type { StaffPermissionKey, UserRole } from '@campus/types';
import { canAccessStaffPermission, hasMinimumRole } from '@campus/shared';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { errorJson, supabaseUnconfiguredJson } from './api-response';

export interface AuthenticatedSession {
  userId: string;
  email: string;
  role: UserRole;
  permissions: StaffPermissionKey[];
}

export async function requireSession(): Promise<
  { ok: true; session: AuthenticatedSession } | { ok: false; response: Response }
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, response: supabaseUnconfiguredJson() };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false, response: errorJson(401, 'UNAUTHORIZED', 'Please sign in to continue.') };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, email')
    .eq('id', user.id)
    .is('deleted_at', null)
    .single();

  if (!profile) {
    return { ok: false, response: errorJson(403, 'PROFILE_MISSING', 'Account profile not found.') };
  }

  let permissions: StaffPermissionKey[] = [];
  if (profile.role === 'staff') {
    const { data: permRows } = await supabase
      .from('staff_permissions')
      .select('permission')
      .eq('user_id', user.id);
    permissions = (permRows ?? []).map((r) => r.permission as StaffPermissionKey);
  }

  return {
    ok: true,
    session: {
      userId: user.id,
      email: profile.email,
      role: profile.role as UserRole,
      permissions,
    },
  };
}

export async function requireRole(minimumRole: UserRole) {
  const auth = await requireSession();
  if (!auth.ok) return auth;
  if (!hasMinimumRole(auth.session.role, minimumRole)) {
    return {
      ok: false as const,
      response: errorJson(403, 'FORBIDDEN', 'You do not have permission for this action.'),
    };
  }
  return auth;
}

export async function requireStaffPermission(permission: StaffPermissionKey) {
  const auth = await requireSession();
  if (!auth.ok) return auth;
  if (!canAccessStaffPermission(auth.session.role, auth.session.permissions, permission)) {
    return {
      ok: false as const,
      response: errorJson(403, 'FORBIDDEN', `Missing required permission: ${permission}.`),
    };
  }
  return auth;
}
