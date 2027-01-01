import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/demo-mode';
import { errorJson, handleApiError, okJson } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import {
  isEmailAlreadyVerified,
  issueAndSendVerificationEmail,
} from '@/lib/server/email-verification';
import { SITE_CONFIG } from '@/lib/site-config';

const resendSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid college email address'),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`resend-ip:${ip}`, 10, 60_000).allowed) {
      return errorJson(
        429,
        'RATE_LIMITED',
        'Too many resend requests. Please wait a moment and try again.',
      );
    }

    const body = resendSchema.parse(await request.json());
    const email = body.email;

    if (!checkRateLimit(`resend-email:${email}`, 1, 45_000).allowed) {
      return errorJson(
        429,
        'COOLDOWN_ACTIVE',
        'Please wait 45 seconds before requesting another verification email.',
      );
    }

    if (await isEmailAlreadyVerified(email)) {
      return okJson({
        alreadyVerified: true,
        emailSent: false,
        emailStatus: 'already_verified',
        message: 'This email address is already verified. You can sign in directly.',
      });
    }

    const originUrl = request.headers.get('origin') || SITE_CONFIG.siteUrl;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email,
          options: {
            emailRedirectTo: `${originUrl.replace(/\/$/, '')}/api/auth/confirm`,
          },
        });
        if (error) {
          return errorJson(400, 'RESEND_FAILED', error.message);
        }
        return okJson({
          alreadyVerified: false,
          emailSent: true,
          emailStatus: 'supabase_confirmation',
          message: `A new verification email has been sent to ${email}.`,
        });
      }
    }

    const dispatch = await issueAndSendVerificationEmail({ email, originUrl });
    return okJson({
      alreadyVerified: false,
      emailSent: dispatch.emailSent,
      emailStatus: dispatch.emailStatus,
      expiresInMinutes: dispatch.expiresInMinutes,
      message: dispatch.message,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
