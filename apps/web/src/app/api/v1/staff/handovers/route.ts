import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireStaffPermission } from '@/lib/server/auth-guard';

const handoverSchema = z.object({
  claimId: z.string().uuid(),
  idVerificationMethod: z.string().trim().min(3).max(80),
  notes: z.string().trim().max(500).optional(),
});

/**
 * Executes the atomic PostgreSQL `complete_handover` RPC (one transaction).
 */
export async function POST(request: Request) {
  try {
    const auth = await requireStaffPermission('can_manage_handovers');
    if (!auth.ok) return auth.response;

    const body = handoverSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase.rpc('complete_handover', {
      p_claim_id: body.claimId,
      p_staff_id: auth.session.userId,
      p_id_verification_method: body.idVerificationMethod,
      p_notes: body.notes ?? null,
    });

    if (error) return handleApiError(error);
    return okJson(data, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
