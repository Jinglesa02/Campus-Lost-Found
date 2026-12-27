import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';

const reportSchema = z.object({
  itemId: z.string().uuid(),
  reason: z.enum([
    'fake_listing',
    'spam',
    'inappropriate_photo',
    'suspicious_activity',
    'misleading_information',
  ]),
  details: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = reportSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('reports')
      .insert({
        item_id: body.itemId,
        reporter_id: auth.session.userId,
        reason: body.reason,
        details: body.details ?? null,
      })
      .select('id, status, created_at')
      .single();

    if (error) return handleApiError(error);
    return okJson(data, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
