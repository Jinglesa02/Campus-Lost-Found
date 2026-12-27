import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Generates a single-use QR handover token. Only the SHA-256 hash is stored in the database.
 */
export function generateQrHandoverToken(ttlMinutes = 15): {
  rawToken: string;
  tokenHash: string;
  expiresAt: string;
} {
  const rawToken = randomBytes(24).toString('base64url');
  const tokenHash = hashQrToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();
  return { rawToken, tokenHash, expiresAt };
}

export function hashQrToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function verifyQrTokenHash(rawToken: string, expectedHash: string): boolean {
  const computed = Buffer.from(hashQrToken(rawToken), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (computed.length !== expected.length) return false;
  return timingSafeEqual(computed, expected);
}
