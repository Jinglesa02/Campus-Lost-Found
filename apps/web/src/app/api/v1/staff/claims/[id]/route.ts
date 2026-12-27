import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireStaffPermission } from '@/lib/server/auth-guard';
import { recordAuditLog } from '@/lib/server/audit';

const decisionSchema = z.object({
  decision: z.enum(['request_info', 'approve', 'reject']),
  note: z.string().trim().max(600).optional(),
});

/**
 * STAFF-ONLY endpoint returning side-by-side claim proof AND isolated item_private_details.
 * Enforces `can_verify_claims` permission and logs every view to audit_logs.
 */
export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireStaffPermission('can_verify_claims');
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data: claim, error } = await supabase
      .from('claims')
      .select('*, items(id, name, category_id, location_breadcrumb, status, incident_date)')
      .eq('id', id)
      .single();

    if (error || !claim) return errorJson(404, 'NOT_FOUND', 'Claim not found.');

    const { data: privateDetails } = await supabase
      .from('item_private_details')
      .select(
        'identifying_marks, stickers_or_scratches, engraving_or_serial_snippet, hidden_contents, additional_staff_notes',
      )
      .eq('item_id', claim.item_id)
      .maybeSingle();

    await recordAuditLog({
      actorId: auth.session.userId,
      action: 'item.private_details_viewed',
      entityType: 'item_private_details',
      entityId: claim.item_id,
      metadata: { claimId: claim.id },
    });

    return okJson({ claim, privateDetails: privateDetails ?? null });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireStaffPermission('can_verify_claims');
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = decisionSchema.parse(await request.json());
    if (
      (body.decision === 'reject' || body.decision === 'request_info') &&
      (!body.note || body.note.length < 5)
    ) {
      return errorJson(
        400,
        'NOTE_REQUIRED',
        'Include a reason or message of at least 5 characters.',
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const nextStatus =
      body.decision === 'approve'
        ? 'ready_for_collection'
        : body.decision === 'reject'
          ? 'rejected'
          : 'more_info_requested';

    const { data, error } = await supabase
      .from('claims')
      .update({
        status: nextStatus,
        reviewer_id: auth.session.userId,
        rejection_reason: body.decision === 'reject' ? body.note : null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, item_id, status')
      .single();

    if (error || !data) return handleApiError(error);

    await supabase.from('claim_verification_logs').insert({
      claim_id: id,
      actor_id: auth.session.userId,
      action:
        body.decision === 'approve'
          ? 'approved'
          : body.decision === 'reject'
            ? 'rejected'
            : 'info_requested',
      note: body.note ?? null,
    });

    await recordAuditLog({
      actorId: auth.session.userId,
      action: `claim.${body.decision}`,
      entityType: 'claim',
      entityId: id,
      metadata: { nextStatus },
    });

    return okJson(data);
  } catch (err) {
    return handleApiError(err);
  }
}
