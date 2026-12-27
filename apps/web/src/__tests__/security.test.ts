// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { canTransitionItemStatus } from '@campus/shared';
import { detectImageMime, sanitizeAndCompressImage } from '@/lib/server/image-hygiene';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { generateQrHandoverToken, verifyQrTokenHash } from '@/lib/server/qr-token';
import { buildBrandEmailHtml } from '@/lib/server/email';

describe('Security, Upload Hygiene, QR & Status Guards (Phases 3, 4, 7, 8)', () => {
  it('rejects disguised non-image payloads by magic bytes', () => {
    const fakeExe = Buffer.from('MZ\x90\x00This is not really an image file');
    expect(detectImageMime(fakeExe)).toBeNull();
  });

  it('compresses valid PNG images and strips EXIF/metadata cleanly via sharp', async () => {
    const rawPng = await sharp({
      create: {
        width: 40,
        height: 40,
        channels: 4,
        background: { r: 60, g: 157, b: 155, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const sanitized = await sanitizeAndCompressImage(rawPng, 'image/png');
    expect(sanitized.mime).toBe('image/webp');
    const meta = await sharp(sanitized.data).metadata();
    expect(meta.exif).toBeUndefined();
  });

  it('generates and verifies SHA-256 hashed single-use QR tokens', () => {
    const { rawToken, tokenHash, expiresAt } = generateQrHandoverToken(15);
    expect(rawToken).not.toBe(tokenHash);
    expect(verifyQrTokenHash(rawToken, tokenHash)).toBe(true);
    expect(verifyQrTokenHash(`${rawToken}tampered`, tokenHash)).toBe(false);
    expect(new Date(expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it('enforces sliding-window rate limiting', () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it('prevents students from transitioning items to any staff-only status', () => {
    expect(canTransitionItemStatus('found', 'pending_verification', 'student').allowed).toBe(false);
    expect(canTransitionItemStatus('claim_requested', 'verified', 'student').allowed).toBe(false);
    expect(canTransitionItemStatus('verified', 'ready_for_collection', 'student').allowed).toBe(
      false,
    );
    expect(canTransitionItemStatus('ready_for_collection', 'returned', 'student').allowed).toBe(
      false,
    );
    expect(canTransitionItemStatus('claim_requested', 'rejected', 'student').allowed).toBe(false);
  });

  it('renders brand-palette HTML emails reminding users no private details are sent', () => {
    const html = buildBrandEmailHtml({
      to: 'student@campus.edu',
      subject: 'Match found',
      heading: 'Potential match found',
      bodyText: 'Check your dashboard to review.',
    });
    expect(html).toContain('#243B53');
    expect(html).toContain('#3C9D9B');
    expect(html).toContain('private identifying details are never included');
  });

  it('ensures SUPABASE_SERVICE_ROLE_KEY is never referenced inside client components', () => {
    const srcRoot = path.resolve(__dirname, '..');
    const stack = [srcRoot];
    const violations: string[] = [];

    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (/\.(ts|tsx)$/.test(entry.name) && !full.includes('__tests__')) {
          const content = fs.readFileSync(full, 'utf8');
          if (content.startsWith("'use client'") && content.includes('SUPABASE_SERVICE_ROLE_KEY')) {
            violations.push(full);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
