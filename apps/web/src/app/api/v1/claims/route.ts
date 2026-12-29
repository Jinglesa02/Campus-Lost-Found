import { z } from 'zod';
import { canClaimItem } from '@campus/shared';
import type { ItemStatus } from '@campus/types';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';

const claimCreateSchema = z.object({
  itemId: z.string().uuid(),
  ownershipProof: z.string().trim().min(10).max(1000),
  additionalInfo: z.string().trim().max(500).optional(),
});

export async function GET() {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data, error } = await supabase
      .from('claims')
      .select(
        'id, item_id, status, ownership_proof, additional_info, rejection_reason, reviewed_at, created_at, updated_at',
      )
      .eq('claimant_id', auth.session.userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) return handleApiError(error);
    return okJson(data ?? []);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`claim:${ip}`, 8, 60_000).allowed) {
      return errorJson(429, 'RATE_LIMITED', 'Too many claim attempts. Please try again shortly.');
    }

    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = claimCreateSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    // Enforce server-side that only active found items can receive new claims.
    const { data: targetItem, error: itemErr } = await supabase
      .from('public_items_view')
      .select('id, type, status')
      .eq('id', body.itemId)
      .maybeSingle();

    if (itemErr) return handleApiError(itemErr);
    if (!targetItem) {
      return errorJson(404, 'NOT_FOUND', 'Item listing not found.');
    }

    const claimCheck = canClaimItem({
      type: targetItem.type as 'lost' | 'found',
      status: targetItem.status as ItemStatus,
    });
    if (!claimCheck.allowed) {
      return errorJson(
        409,
        'ITEM_NOT_CLAIMABLE',
        claimCheck.reason ?? 'This item is not open for ownership claims.',
      );
    }

    const { data, error } = await supabase
      .from('claims')
      .insert({
        item_id: body.itemId,
        claimant_id: auth.session.userId,
        status: 'pending',
        ownership_proof: body.ownershipProof,
        additional_info: body.additionalInfo ?? null,
      })
      .select('id, item_id, status, created_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return errorJson(409, 'DUPLICATE_CLAIM', 'You already have an active claim for this item.');
      }
      return handleApiError(error);
    }

    return okJson(data, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
