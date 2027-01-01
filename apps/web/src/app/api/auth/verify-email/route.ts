import { z } from 'zod';
import { errorJson, handleApiError, okJson } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import { verifyByLinkToken, verifyByOtpCode } from '@/lib/server/email-verification';

const verifySchema = z.union([
  z.object({ token: z.string().trim().min(16).max(256) }),
  z.object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  }),
]);

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`verify-email:${ip}`, 12, 60_000).allowed) {
      return errorJson(
        429,
        'RATE_LIMITED',
        'Too many verification attempts. Please wait a minute before trying again.',
      );
    }

    const body = verifySchema.parse(await request.json());
    const result =
      'token' in body
        ? await verifyByLinkToken(body.token)
        : await verifyByOtpCode(body.email, body.code);

    if (result.status === 'verified') {
      return okJson({
        verified: true,
        alreadyVerified: false,
        message: 'Your email address has been verified. You can now sign in.',
      });
    }

    if (result.status === 'already_verified') {
      return okJson({
        verified: true,
        alreadyVerified: true,
        message: 'This email address is already verified. You can sign in directly.',
      });
    }

    if (result.status === 'expired') {
      return errorJson(
        410,
        'TOKEN_EXPIRED',
        'This verification link or code has expired. Please request a new verification email.',
      );
    }

    return errorJson(
      400,
      'INVALID_VERIFICATION',
      'The verification link or code is invalid or has already been used.',
    );
  } catch (err) {
    return handleApiError(err);
  }
}
