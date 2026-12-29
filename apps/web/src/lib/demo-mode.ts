export type DemoRole = 'student' | 'staff' | 'super_admin';

export const DEMO_SESSION_COOKIE = 'campus_lf_demo_session';

export const DEMO_ROLE_HOME: Record<DemoRole, string> = {
  student: '/dashboard',
  staff: '/staff/dashboard',
  super_admin: '/admin/dashboard',
};

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Isolated demo mode is ONLY enabled when explicitly opted in via NEXT_PUBLIC_DEMO_MODE="true"
 * AND real Supabase credentials are absent. Demo data can never mix with a live database.
 */
export function isDemoModeEnabled(): boolean {
  return !isSupabaseConfigured() && process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
}
