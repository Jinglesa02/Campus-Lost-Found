import 'server-only';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sendNotificationEmail } from '@/lib/server/email';
import { SITE_CONFIG } from '@/lib/site-config';

const LINK_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface PendingVerificationRecord {
  email: string;
  userId?: string | null;
  tokenHash: string;
  codeHash: string;
  expiresAt: number;
  codeExpiresAt: number;
  usedAt: number | null;
  createdAt: number;
}

// Ephemeral fallback store strictly for environments without a database table configured yet.
const memoryStore = new Map<string, PendingVerificationRecord>();
const verifiedEmailsMemory = new Set<string>();

export function hashSecret(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

function safeHashEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM_ADDRESS);
}

export async function isEmailAlreadyVerified(emailRaw: string): Promise<boolean> {
  const email = emailRaw.trim().toLowerCase();
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data } = await admin
      .from('profiles')
      .select('email_verified')
      .eq('email', email)
      .maybeSingle();
    if (data?.email_verified) return true;
  }
  return verifiedEmailsMemory.has(email);
}

/**
 * Generates a single-use verification link token + 6-digit OTP, stores ONLY SHA-256 hashes,
 * and dispatches the verification email directly to the user's actual registered email address.
 * Never returns raw tokens or codes to callers/clients.
 */
export async function issueAndSendVerificationEmail(params: {
  email: string;
  fullName?: string;
  userId?: string | null;
  originUrl?: string;
}): Promise<{
  emailSent: boolean;
  emailStatus: 'sent' | 'provider_not_configured' | 'send_failed';
  expiresInMinutes: number;
  message: string;
}> {
  const email = params.email.trim().toLowerCase();
  const rawToken = randomBytes(32).toString('base64url');
  const rawCode = String(randomInt(100000, 1000000));
  const tokenHash = hashSecret(rawToken);
  const codeHash = hashSecret(`${email}:${rawCode}`);
  const now = Date.now();
  const expiresAt = now + LINK_TTL_MS;
  const codeExpiresAt = now + CODE_TTL_MS;

  const admin = createSupabaseAdminClient();
  if (admin) {
    // Invalidate previous unused tokens for this email before issuing a fresh one.
    await admin
      .from('email_verification_tokens')
      .update({ used_at: new Date(now).toISOString() })
      .eq('email', email)
      .is('used_at', null);

    await admin.from('email_verification_tokens').insert({
      user_id: params.userId ?? null,
      email,
      token_hash: tokenHash,
      code_hash: codeHash,
      expires_at: new Date(expiresAt).toISOString(),
      code_expires_at: new Date(codeExpiresAt).toISOString(),
    });
  } else {
    memoryStore.set(email, {
      email,
      userId: params.userId ?? null,
      tokenHash,
      codeHash,
      expiresAt,
      codeExpiresAt,
      usedAt: null,
      createdAt: now,
    });
  }

  const baseUrl = (params.originUrl || SITE_CONFIG.siteUrl).replace(/\/$/, '');
  const verifyLink = `${baseUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const greeting = params.fullName ? `Hi ${params.fullName},` : 'Hello,';

  const result = await sendNotificationEmail({
    to: email,
    subject: `Verify your email — ${SITE_CONFIG.name}`,
    heading: 'Confirm your college email address',
    bodyText: `${greeting} thanks for registering with ${SITE_CONFIG.name}. Click the button below to verify your email address (link expires in 24 hours). You can also enter the 6-digit verification code ${rawCode} on the verification screen (code expires in 15 minutes). If you did not create an account, you can safely ignore this email.`,
    actionLabel: 'Verify Email Address',
    actionUrl: verifyLink,
  });

  if (result.sent) {
    return {
      emailSent: true,
      emailStatus: 'sent',
      expiresInMinutes: 15,
      message: `A verification email has been sent to ${email}.`,
    };
  }

  if (result.skipped) {
    return {
      emailSent: false,
      emailStatus: 'provider_not_configured',
      expiresInMinutes: 15,
      message:
        'Verification email could not be delivered because the email provider (RESEND_API_KEY / EMAIL_FROM_ADDRESS) is not configured on this deployment.',
    };
  }

  return {
    emailSent: false,
    emailStatus: 'send_failed',
    expiresInMinutes: 15,
    message: 'We could not deliver the verification email right now. Please try resending in a moment.',
  };
}

export type VerifyResult =
  | { status: 'verified'; email: string }
  | { status: 'already_verified'; email?: string }
  | { status: 'expired' }
  | { status: 'invalid' };

export async function verifyByLinkToken(rawToken: string): Promise<VerifyResult> {
  const tokenHash = hashSecret(rawToken.trim());
  const nowIso = new Date().toISOString();
  const admin = createSupabaseAdminClient();

  if (admin) {
    const { data: row } = await admin
      .from('email_verification_tokens')
      .select('id, user_id, email, expires_at, used_at')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (!row) return { status: 'invalid' };
    if (await isEmailAlreadyVerified(row.email)) {
      return { status: 'already_verified', email: row.email };
    }
    if (row.used_at) return { status: 'invalid' };
    if (new Date(row.expires_at).getTime() < Date.now()) return { status: 'expired' };

    await admin
      .from('email_verification_tokens')
      .update({ used_at: nowIso })
      .eq('id', row.id);

    if (row.user_id) {
      await admin.auth.admin.updateUserById(row.user_id, { email_confirm: true });
      await admin.from('profiles').update({ email_verified: true }).eq('id', row.user_id);
    } else {
      await admin.from('profiles').update({ email_verified: true }).eq('email', row.email);
    }

    verifiedEmailsMemory.add(row.email);
    return { status: 'verified', email: row.email };
  }

  for (const [email, rec] of memoryStore.entries()) {
    if (!safeHashEqual(rec.tokenHash, tokenHash)) continue;
    if (verifiedEmailsMemory.has(email)) return { status: 'already_verified', email };
    if (rec.usedAt) return { status: 'invalid' };
    if (rec.expiresAt < Date.now()) return { status: 'expired' };
    rec.usedAt = Date.now();
    verifiedEmailsMemory.add(email);
    return { status: 'verified', email };
  }

  return { status: 'invalid' };
}

export async function verifyByOtpCode(emailRaw: string, rawCode: string): Promise<VerifyResult> {
  const email = emailRaw.trim().toLowerCase();
  const codeHash = hashSecret(`${email}:${rawCode.trim()}`);
  const nowIso = new Date().toISOString();

  if (await isEmailAlreadyVerified(email)) {
    return { status: 'already_verified', email };
  }

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data: row } = await admin
      .from('email_verification_tokens')
      .select('id, user_id, email, code_hash, code_expires_at, used_at')
      .eq('email', email)
      .is('used_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!row) return { status: 'invalid' };
    if (new Date(row.code_expires_at).getTime() < Date.now()) return { status: 'expired' };
    if (!safeHashEqual(row.code_hash, codeHash)) return { status: 'invalid' };

    await admin
      .from('email_verification_tokens')
      .update({ used_at: nowIso })
      .eq('id', row.id);

    if (row.user_id) {
      await admin.auth.admin.updateUserById(row.user_id, { email_confirm: true });
      await admin.from('profiles').update({ email_verified: true }).eq('id', row.user_id);
    } else {
      await admin.from('profiles').update({ email_verified: true }).eq('email', email);
    }

    verifiedEmailsMemory.add(email);
    return { status: 'verified', email };
  }

  const rec = memoryStore.get(email);
  if (!rec || rec.usedAt) return { status: 'invalid' };
  if (rec.codeExpiresAt < Date.now()) return { status: 'expired' };
  if (!safeHashEqual(rec.codeHash, codeHash)) return { status: 'invalid' };

  rec.usedAt = Date.now();
  verifiedEmailsMemory.add(email);
  return { status: 'verified', email };
}
