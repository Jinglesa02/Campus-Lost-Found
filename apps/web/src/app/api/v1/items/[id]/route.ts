import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';

const patchSchema = z.object({
  name: z.string().trim().min(3).max(80).optional(),
  description: z.string().trim().min(10).max(1000).optional(),
});

/**
 * GET /api/v1/items/:id — returns strictly public_items_view (NO private details).
 */
export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('public_items_view')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return errorJson(404, 'NOT_FOUND', 'Item listing not found.');
    }

    const { data: images } = await supabase
      .from('item_images')
      .select('id, storage_path, alt_text, sort_order')
      .eq('item_id', id)
      .order('sort_order');

    return okJson({ ...data, images: images ?? [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = patchSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('items')
      .update(body)
      .eq('id', id)
      .eq('reporter_id', auth.session.userId)
      .in('status', ['lost', 'found'])
      .select('id, name, description, status, updated_at')
      .single();

    if (error || !data) {
      return errorJson(
        403,
        'NOT_ELIGIBLE',
        'Item cannot be edited while under review or owned by another user.',
      );
    }
    return okJson(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('items')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('reporter_id', auth.session.userId)
      .in('status', ['lost', 'found'])
      .select('id')
      .single();

    if (error || !data) {
      return errorJson(403, 'NOT_ELIGIBLE', 'Only eligible own reports can be withdrawn.');
    }
    return okJson({ withdrawnId: data.id });
  } catch (err) {
    return handleApiError(err);
  }
}
