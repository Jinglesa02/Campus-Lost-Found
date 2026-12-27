import 'server-only';
import sharp from 'sharp';
import { DEFAULT_POLICY_VALUES } from '@campus/shared';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Verifies real image magic bytes (prevents disguised executable uploads).
 */
export function detectImageMime(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

/**
 * Validates type, size, magic bytes, resizes, compresses, and STRIPS all EXIF metadata (including GPS).
 */
export async function sanitizeAndCompressImage(
  buffer: Buffer,
  declaredMime: string,
): Promise<{ data: Buffer; mime: 'image/webp'; extension: 'webp' }> {
  if (!ALLOWED_MIME.has(declaredMime)) {
    throw new Error('Only JPG, PNG, and WebP images are permitted.');
  }
  if (buffer.length > DEFAULT_POLICY_VALUES.maxImageSizeBytes) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }
  const realMime = detectImageMime(buffer);
  if (!realMime || !ALLOWED_MIME.has(realMime)) {
    throw new Error('Uploaded file content does not match a valid image.');
  }

  // sharp strips EXIF/IPTC/XMP metadata by default when `withMetadata()` is NOT called.
  const sanitized = await sharp(buffer)
    .rotate()
    .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  return { data: sanitized, mime: 'image/webp', extension: 'webp' };
}
