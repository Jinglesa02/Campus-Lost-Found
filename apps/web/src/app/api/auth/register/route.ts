import { createRegisterSchema } from '@campus/validation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/demo-mode';
import { errorJson, handleApiError, okJson } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import {
  isEmailAlreadyVerified,
  issueAndSendVerificationEmail,
} from '@/lib/server/email-verification';
import { DEV_ALLOWED_EMAIL_DOMAINS } from '@/dev/seed-data';
import { SITE_CONFIG } from '@/lib/site-config';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`register:${ip}`, 8, 60_000).allowed) {
      return errorJson(
        429,
        'RATE_LIMITED',
        'Too many registration attempts. Please wait a minute and try again.',
      );
    }

    const rawBody = await request.json();
    let allowedDomains: readonly string[] = DEV_ALLOWED_EMAIL_DOMAINS;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data: settings } = await supabase
          .from('institution_settings')
          .select('allowed_email_domains')
          .eq('id', 'default')
          .maybeSingle();
        if (settings?.allowed_email_domains?.length) {
          allowedDomains = settings.allowed_email_domains;
        }
      }
    }

    const parsed = createRegisterSchema(allowedDomains).parse(rawBody);
    const email = parsed.email.trim().toLowerCase();
    const originUrl = request.headers.get('origin') || SITE_CONFIG.siteUrl;

    if (await isEmailAlreadyVerified(email)) {
      return errorJson(
        409,
        'ALREADY_VERIFIED',
        'An account with this email address is already verified. Please sign in instead.',
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: parsed.password,
          options: {
            emailRedirectTo: `${originUrl.replace(/\/$/, '')}/api/auth/confirm`,
            data: {
              full_name: parsed.fullName,
              student_id: parsed.studentId,
              department_id: parsed.departmentId,
            },
          },
        });

        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered')) {
            return errorJson(
              409,
              'EMAIL_EXISTS',
              'This email is already registered. Sign in or request a new verification email.',
            );
          }
          return errorJson(400, 'SIGNUP_FAILED', error.message);
        }

        if (data.user?.email_confirmed_at) {
          return okJson(
            {
              email,
              alreadyVerified: true,
              emailSent: false,
              emailStatus: 'already_verified',
              message: 'Your account is already verified. You can sign in now.',
            },
            200,
          );
        }

        return okJson(
          {
            email,
            alreadyVerified: false,
            emailSent: true,
            emailStatus: 'supabase_confirmation',
            message: `A verification email has been sent to ${email}. Please check your inbox and spam folder.`,
          },
          201,
        );
      }
    }

    // Fallback: issue secure hashed link/OTP and dispatch via Resend to the ACTUAL registered email.
    const dispatch = await issueAndSendVerificationEmail({
      email,
      fullName: parsed.fullName,
      originUrl,
    });

    return okJson(
      {
        email,
        alreadyVerified: false,
        emailSent: dispatch.emailSent,
        emailStatus: dispatch.emailStatus,
        expiresInMinutes: dispatch.expiresInMinutes,
        message: dispatch.message,
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
