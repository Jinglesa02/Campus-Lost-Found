import { randomUUID } from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';
import { sanitizeAndCompressImage } from '@/lib/server/image-hygiene';

export async function POST(request: Request) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return errorJson(400, 'MISSING_FILE', 'Attach an image file under the "file" field.');
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const sanitized = await sanitizeAndCompressImage(buffer, file.type);

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'item-images';
    const safePath = `${auth.session.userId}/${randomUUID()}.${sanitized.extension}`;

    const { error } = await supabase.storage.from(bucket).upload(safePath, sanitized.data, {
      contentType: sanitized.mime,
      upsert: false,
    });

    if (error) return handleApiError(error);

    return okJson(
      { storagePath: safePath, mime: sanitized.mime, bytes: sanitized.data.byteLength },
      201,
    );
  } catch (err) {
    if (err instanceof Error && (err.message.includes('image') || err.message.includes('5 MB'))) {
      return errorJson(400, 'INVALID_IMAGE', err.message);
    }
    return handleApiError(err);
  }
}
