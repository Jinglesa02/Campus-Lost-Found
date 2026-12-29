/**
 * Edge- and Node-compatible HMAC-SHA256 signing/verification for isolated demo sessions.
 * NEVER used when Supabase is configured — strictly gated by `isDemoModeEnabled()`.
 */
import type { DemoRole } from './demo-mode';

const VALID_ROLES = new Set<DemoRole>(['student', 'staff', 'super_admin']);
const FALLBACK_DEMO_SECRET = 'campus-lf-isolated-demo-signing-key-v1';

function getDemoSigningSecret(): string {
  return process.env.APP_SIGNING_SECRET || FALLBACK_DEMO_SECRET;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function hmacHex(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(getDemoSigningSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return bytesToHex(new Uint8Array(sig));
}

export async function signDemoSessionToken(role: DemoRole): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 24 hours
  const payload = `${role}.${exp}`;
  const sig = await hmacHex(payload);
  return `${payload}.${sig}`;
}

export async function verifyDemoSessionToken(
  token: string | undefined | null,
): Promise<DemoRole | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [roleRaw, expRaw, sig] = parts;
  if (!roleRaw || !expRaw || !sig) return null;
  if (!VALID_ROLES.has(roleRaw as DemoRole)) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;

  const expected = await hmacHex(`${roleRaw}.${expRaw}`);
  if (!timingSafeEqualStr(sig, expected)) return null;
  return roleRaw as DemoRole;
}
