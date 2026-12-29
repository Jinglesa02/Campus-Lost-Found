import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { DEMO_ROLE_HOME, DEMO_SESSION_COOKIE, isDemoModeEnabled } from '@/lib/demo-mode';
import { signDemoSessionToken, verifyDemoSessionToken } from '@/lib/demo-token';
import { DEV_USER_BY_ROLE } from '@/dev/seed-data';

const roleSchema = z.object({
  role: z.enum(['student', 'staff', 'super_admin']),
});

export async function GET() {
  if (!isDemoModeEnabled()) {
    return NextResponse.json(
      { ok: false, error: { code: 'DEMO_DISABLED', message: 'Demo mode is disabled.' } },
      { status: 404 },
    );
  }
  const cookieStore = await cookies();
  const role = await verifyDemoSessionToken(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
  if (!role) {
    return NextResponse.json({ ok: true, data: null });
  }
  const user = DEV_USER_BY_ROLE[role];
  return NextResponse.json({
    ok: true,
    data: { role, email: user.email, fullName: user.fullName },
  });
}

export async function POST(request: Request) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json(
      { ok: false, error: { code: 'DEMO_DISABLED', message: 'Demo mode is disabled.' } },
      { status: 404 },
    );
  }

  const parsed = roleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'INVALID_ROLE', message: 'Choose student, staff, or super_admin.' } },
      { status: 400 },
    );
  }

  const { role } = parsed.data;
  const token = await signDemoSessionToken(role);
  const user = DEV_USER_BY_ROLE[role];

  const response = NextResponse.json({
    ok: true,
    data: {
      role,
      redirectTo: DEMO_ROLE_HOME[role],
      email: user.email,
      fullName: user.fullName,
    },
  });

  response.cookies.set(DEMO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, data: { signedOut: true } });
  response.cookies.set(DEMO_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
