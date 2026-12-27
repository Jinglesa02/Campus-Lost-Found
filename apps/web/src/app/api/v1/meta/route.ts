import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const [cats, locs, depts, settings] = await Promise.all([
      supabase
        .from('categories')
        .select('id, name, slug, icon, requires_deposit')
        .eq('is_active', true)
        .is('deleted_at', null)
        .order('name'),
      supabase
        .from('locations')
        .select('id, name, parent_id, building_code')
        .eq('is_active', true)
        .is('deleted_at', null)
        .order('name'),
      supabase
        .from('departments')
        .select('id, name, code')
        .eq('is_active', true)
        .is('deleted_at', null)
        .order('name'),
      supabase
        .from('institution_settings')
        .select('institution_name, allowed_email_domains, item_expiry_days')
        .eq('id', 'default')
        .single(),
    ]);

    return okJson({
      categories: cats.data ?? [],
      locations: locs.data ?? [],
      departments: depts.data ?? [],
      publicSettings: settings.data ?? null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
