import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_SESSION_COOKIE, isDemoModeEnabled } from '@/lib/demo-mode';
import { verifyDemoSessionToken } from '@/lib/demo-token';

const PROTECTED_STUDENT_PREFIXES = [
  '/dashboard',
  '/report',
  '/my-reports',
  '/my-claims',
  '/notifications',
  '/profile',
  '/settings',
];

function isProtectedPath(path: string) {
  const isStaff = path.startsWith('/staff');
  const isAdmin = path.startsWith('/admin');
  const isStudent = PROTECTED_STUDENT_PREFIXES.some((p) => path.startsWith(p));
  return { isStaff, isAdmin, isStudent, any: isStaff || isAdmin || isStudent };
}

function redirectToLogin(request: NextRequest, path: string) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.searchParams.set('next', path);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const { isStaff, isAdmin, any: requiresAuth } = isProtectedPath(path);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed when Supabase is not configured:
  // - If explicit isolated demo mode is active, require a signed demo session cookie & enforce roles.
  // - Otherwise, block all protected routes and redirect to /login.
  if (!url || !anonKey) {
    if (!requiresAuth) {
      return NextResponse.next();
    }

    if (!isDemoModeEnabled()) {
      return redirectToLogin(request, path);
    }

    const token = request.cookies.get(DEMO_SESSION_COOKIE)?.value;
    const role = await verifyDemoSessionToken(token);
    if (!role) {
      return redirectToLogin(request, path);
    }

    if (isAdmin && role !== 'super_admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    if (isStaff && role !== 'staff' && role !== 'super_admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (requiresAuth && !user) {
    return redirectToLogin(request, path);
  }

  if (user && (isStaff || isAdmin)) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .is('deleted_at', null)
      .single();

    const role = profile?.role ?? 'student';
    if (isAdmin && role !== 'super_admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    if (isStaff && role !== 'staff' && role !== 'super_admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health|api/auth).*)'],
};
