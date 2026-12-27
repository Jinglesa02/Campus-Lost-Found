import { adminSettingsSchema } from '@campus/validation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireRole } from '@/lib/server/auth-guard';
import { recordAuditLog } from '@/lib/server/audit';

export async function GET() {
  try {
    const auth = await requireRole('super_admin');
    if (!auth.ok) return auth.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('institution_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (error) return handleApiError(error);
    return okJson(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireRole('super_admin');
    if (!auth.ok) return auth.response;

    const body = adminSettingsSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const domains = body.allowedEmailDomains
      .split(',')
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean);

    const { data, error } = await supabase
      .from('institution_settings')
      .update({
        institution_name: body.institutionName,
        allowed_email_domains: domains,
        item_expiry_days: body.itemExpiryDays,
        expiry_reminder_days_before: body.expiryReminderDaysBefore,
        unclaimed_retention_days: body.unclaimedRetentionDays,
        weight_category: body.weightCategory,
        weight_name: body.weightName,
        weight_location: body.weightLocation,
        weight_date: body.weightDate,
        weight_description: body.weightDescription,
        threshold_high: body.thresholdHigh,
        threshold_possible: body.thresholdPossible,
      })
      .eq('id', 'default')
      .select('*')
      .single();

    if (error) return handleApiError(error);

    await recordAuditLog({
      actorId: auth.session.userId,
      action: 'settings.updated',
      entityType: 'institution_settings',
      entityId: 'default',
      metadata: { domainsCount: domains.length, itemExpiryDays: body.itemExpiryDays },
    });

    return okJson(data);
  } catch (err) {
    return handleApiError(err);
  }
}
