import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Handles Supabase Auth email confirmation links (`?token_hash=...&type=signup|email`)
 * and redirects cleanly to `/verify-email` without ever exposing tokens in the destination URL.
 */
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type') as EmailOtpType | null;
  const target = new URL('/verify-email', request.url);

  if (!tokenHash || !type) {
    target.searchParams.set('status', 'invalid');
    return NextResponse.redirect(target);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    target.searchParams.set('status', 'unconfigured');
    return NextResponse.redirect(target);
  }

  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('expired')) {
      target.searchParams.set('status', 'expired');
    } else if (msg.includes('already')) {
      target.searchParams.set('status', 'already_verified');
    } else {
      target.searchParams.set('status', 'invalid');
    }
    return NextResponse.redirect(target);
  }

  target.searchParams.set('status', 'verified');
  return NextResponse.redirect(target);
}
