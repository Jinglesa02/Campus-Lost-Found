import { NextResponse } from 'next/server';
import { getServerPageSession } from '@/lib/server/page-auth';
import { isDemoModeEnabled } from '@/lib/demo-mode';

export async function GET() {
  const session = await getServerPageSession();
  if (!session) {
    return NextResponse.json({
      ok: true,
      data: {
        authenticated: false,
        role: null,
        isDemoMode: isDemoModeEnabled(),
      },
    });
  }

  return NextResponse.json({
    ok: true,
    data: {
      authenticated: true,
      role: session.role,
      email: session.email,
      fullName: session.fullName,
      isDemo: session.isDemo,
      isDemoMode: isDemoModeEnabled(),
    },
  });
}
