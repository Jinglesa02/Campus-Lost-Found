import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { UserRole } from '@campus/types';
import { DEMO_SESSION_COOKIE, isDemoModeEnabled, isSupabaseConfigured } from '@/lib/demo-mode';
import { verifyDemoSessionToken } from '@/lib/demo-token';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DEV_USER_BY_ROLE } from '@/dev/seed-data';

export interface PageSession {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  isDemo: boolean;
}

export async function getServerPageSession(): Promise<PageSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, email, full_name')
      .eq('id', user.id)
      .is('deleted_at', null)
      .single();

    if (!profile) return null;

    return {
      userId: user.id,
      email: profile.email,
      fullName: profile.full_name || profile.email,
      role: profile.role as UserRole,
      isDemo: false,
    };
  }

  if (isDemoModeEnabled()) {
    const cookieStore = await cookies();
    const token = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
    const role = await verifyDemoSessionToken(token);
    if (!role) return null;

    const demoUser = DEV_USER_BY_ROLE[role];
    return {
      userId: demoUser.id,
      email: demoUser.email,
      fullName: demoUser.fullName,
      role: demoUser.role,
      isDemo: true,
    };
  }

  return null;
}

export async function requirePageSession(options?: {
  allowedRoles?: readonly UserRole[];
  nextPath?: string;
}): Promise<PageSession> {
  const session = await getServerPageSession();
  if (!session) {
    const next = options?.nextPath ? `?next=${encodeURIComponent(options.nextPath)}` : '';
    redirect(`/login${next}`);
  }

  if (options?.allowedRoles && !options.allowedRoles.includes(session.role)) {
    redirect('/dashboard');
  }

  return session;
}
