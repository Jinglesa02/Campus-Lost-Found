import { canAccessStaffPermission } from '@campus/shared';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';

/**
 * Sanitized digital receipt endpoint.
 * Strictly limited to the collector or staff with `can_manage_handovers`.
 * NEVER includes private identifying details.
 */
export async function GET(_req: Request, context: { params: Promise<{ receiptRef: string }> }) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const { receiptRef } = await context.params;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('handovers')
      .select(
        'receipt_reference, handed_over_at, staff_id, collector_id, result, items(name, description, categories(name))',
      )
      .eq('receipt_reference', receiptRef)
      .single();

    if (error || !data) return errorJson(404, 'NOT_FOUND', 'Receipt not found.');

    const isCollector = data.collector_id === auth.session.userId;
    const isAuthorizedStaff = canAccessStaffPermission(
      auth.session.role,
      auth.session.permissions,
      'can_manage_handovers',
    );
    if (!isCollector && !isAuthorizedStaff) {
      return errorJson(403, 'FORBIDDEN', 'You do not have access to this receipt.');
    }

    return okJson({
      receiptReference: data.receipt_reference,
      handedOverAt: data.handed_over_at,
      verificationStatus: 'verified_and_handed_over',
      staffReference: data.staff_id,
      item: data.items,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
