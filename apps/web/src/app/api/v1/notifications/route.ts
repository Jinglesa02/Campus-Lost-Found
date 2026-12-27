import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';

const markReadSchema = z.object({
  notificationId: z.string().uuid().optional(),
  markAll: z.boolean().optional(),
});

export async function GET() {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('notifications')
      .select('id, event, channel, title, body, action_url, read_at, created_at')
      .eq('user_id', auth.session.userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return handleApiError(error);
    return okJson(data ?? []);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = markReadSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const now = new Date().toISOString();
    if (body.markAll) {
      await supabase
        .from('notifications')
        .update({ read_at: now })
        .eq('user_id', auth.session.userId)
        .is('read_at', null);
      return okJson({ markedAll: true });
    }

    if (body.notificationId) {
      await supabase
        .from('notifications')
        .update({ read_at: now })
        .eq('id', body.notificationId)
        .eq('user_id', auth.session.userId);
    }
    return okJson({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
