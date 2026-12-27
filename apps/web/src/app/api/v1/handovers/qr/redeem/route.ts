import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireStaffPermission } from '@/lib/server/auth-guard';
import { hashQrToken } from '@/lib/server/qr-token';

const schema = z.object({
  claimId: z.string().uuid(),
  token: z.string().min(10).max(128),
});

/**
 * Phase 7: Validates single-use QR handover token for staff & invalidates immediately.
 * Staff MUST still perform physical ID verification separately before calling /staff/handovers.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireStaffPermission('can_manage_handovers');
    if (!auth.ok) return auth.response;

    const body = schema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const tokenHash = hashQrToken(body.token);
    const { data: row } = await supabase
      .from('handover_qr_tokens')
      .select('id, claim_id, expires_at, used_at')
      .eq('token_hash', tokenHash)
      .maybeSingle();

    if (!row) return errorJson(404, 'INVALID_TOKEN', 'QR token not recognized.');
    if (row.claim_id !== body.claimId)
      return errorJson(403, 'CLAIM_MISMATCH', 'Token belongs to a different claim.');
    if (row.used_at) return errorJson(409, 'TOKEN_USED', 'This QR token has already been used.');
    if (new Date(row.expires_at).getTime() < Date.now())
      return errorJson(410, 'TOKEN_EXPIRED', 'This QR token has expired.');

    const { error } = await supabase
      .from('handover_qr_tokens')
      .update({ used_at: new Date().toISOString(), used_by_staff_id: auth.session.userId })
      .eq('id', row.id);

    if (error) return handleApiError(error);
    return okJson({
      verified: true,
      reminder: 'Complete physical institutional ID verification before finalizing handover.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}
