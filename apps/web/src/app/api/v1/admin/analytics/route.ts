import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireRole } from '@/lib/server/auth-guard';

export async function GET(request: Request) {
  try {
    const auth = await requireRole('super_admin');
    if (!auth.ok) return auth.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const url = new URL(request.url);
    const from = url.searchParams.get('from') || undefined;
    const to = url.searchParams.get('to') || undefined;

    const { data, error } = await supabase.rpc('get_admin_analytics', {
      p_from: from,
      p_to: to,
    });
    if (error) return handleApiError(error);
    return okJson(data);
  } catch (err) {
    return handleApiError(err);
  }
}
