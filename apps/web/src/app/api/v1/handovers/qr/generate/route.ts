import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';
import { generateQrHandoverToken } from '@/lib/server/qr-token';

const schema = z.object({ claimId: z.string().uuid() });

/**
 * Phase 7: Generates a single-use, short-lived QR handover token (stored SHA-256 hashed).
 * Never replaces physical campus ID verification.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = schema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data: claim } = await supabase
      .from('claims')
      .select('id, claimant_id, status')
      .eq('id', body.claimId)
      .eq('claimant_id', auth.session.userId)
      .single();

    if (!claim || claim.status !== 'ready_for_collection') {
      return errorJson(
        400,
        'NOT_READY',
        'QR tokens can only be generated for claims ready for collection.',
      );
    }

    const { rawToken, tokenHash, expiresAt } = generateQrHandoverToken(15);
    const { error } = await supabase.from('handover_qr_tokens').insert({
      claim_id: claim.id,
      claimant_id: auth.session.userId,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    if (error) return handleApiError(error);
    return okJson({ token: rawToken, expiresAt }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
