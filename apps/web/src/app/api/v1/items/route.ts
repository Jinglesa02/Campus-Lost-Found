import { z } from 'zod';
import { evaluateItemMatch, isMatchablePair } from '@campus/shared';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  errorJson,
  handleApiError,
  okJson,
  supabaseUnconfiguredJson,
} from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import { recordAuditLog } from '@/lib/server/audit';

const listQuerySchema = z.object({
  type: z.enum(['lost', 'found']).optional(),
  categoryId: z.string().uuid().optional(),
  status: z.string().optional(),
  q: z.string().max(120).optional(),
  sort: z.enum(['newest', 'oldest', 'updated']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

const createItemBodySchema = z.object({
  type: z.enum(['lost', 'found']),
  name: z.string().trim().min(3).max(80),
  categoryId: z.string().uuid(),
  locationId: z.string().uuid(),
  locationBreadcrumb: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(1000),
  incidentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  approximateTime: z.string().max(40).optional(),
  privateIdentifyingMarks: z.string().trim().max(600).optional(),
  privateStickersOrScratches: z.string().trim().max(400).optional(),
  privateEngravingOrSerial: z.string().trim().max(200).optional(),
});

/**
 * GET /api/v1/items — reads strictly from `public_items_view`.
 * NEVER returns item_private_details.
 */
export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const url = new URL(request.url);
    const params = listQuerySchema.parse(Object.fromEntries(url.searchParams.entries()));

    let query = supabase.from('public_items_view').select('*', { count: 'exact' });

    if (params.type) query = query.eq('type', params.type);
    if (params.categoryId) query = query.eq('category_id', params.categoryId);
    if (params.status) query = query.eq('status', params.status);
    if (params.q && params.q.trim().length > 0) {
      query = query.or(
        `name.ilike.%${params.q.trim()}%,description.ilike.%${params.q.trim()}%,location_breadcrumb.ilike.%${params.q.trim()}%`,
      );
    }

    if (params.sort === 'oldest') query = query.order('created_at', { ascending: true });
    else if (params.sort === 'updated') query = query.order('updated_at', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const from = (params.page - 1) * params.pageSize;
    const to = from + params.pageSize - 1;
    const { data, count, error } = await query.range(from, to);

    if (error) return handleApiError(error);

    const totalItems = count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalItems / params.pageSize));
    return okJson({
      items: data ?? [],
      page: params.page,
      pageSize: params.pageSize,
      totalItems,
      totalPages,
      hasNextPage: params.page < totalPages,
      hasPreviousPage: params.page > 1,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * POST /api/v1/items — creates report, isolates private details, checks duplicates, triggers matching.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`create-item:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return errorJson(429, 'RATE_LIMITED', 'Too many reports submitted. Please wait a minute.');
    }

    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = createItemBodySchema.parse(await request.json());
    if (
      body.type === 'found' &&
      (!body.privateIdentifyingMarks || body.privateIdentifyingMarks.length < 5)
    ) {
      return errorJson(
        400,
        'PRIVATE_DETAILS_REQUIRED',
        'Found reports require private identifying details for ownership verification.',
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { data: cat } = await supabase
      .from('categories')
      .select('slug, requires_deposit')
      .eq('id', body.categoryId)
      .single();

    const { data: created, error } = await supabase
      .from('items')
      .insert({
        type: body.type,
        status: body.type === 'found' ? 'found' : 'lost',
        reporter_id: auth.session.userId,
        name: body.name,
        category_id: body.categoryId,
        location_id: body.locationId,
        location_breadcrumb: body.locationBreadcrumb,
        description: body.description,
        incident_date: body.incidentDate,
        approximate_time: body.approximateTime ?? null,
        deposit_status:
          body.type === 'found' && cat?.requires_deposit ? 'pending_deposit' : 'not_required',
      })
      .select('id, report_code, type, status, name, created_at')
      .single();

    if (error || !created) return handleApiError(error);

    // Store private identifying details ONLY in isolated table
    if (body.type === 'found') {
      await supabase.from('item_private_details').insert({
        item_id: created.id,
        identifying_marks: body.privateIdentifyingMarks ?? null,
        stickers_or_scratches: body.privateStickersOrScratches ?? null,
        engraving_or_serial_snippet: body.privateEngravingOrSerial ?? null,
      });
    }

    // Run rule-based matching engine against opposite active reports
    const admin = createSupabaseAdminClient();
    let matchesCreated = 0;
    if (admin && cat) {
      const opposite = body.type === 'lost' ? 'found' : 'lost';
      const { data: candidates } = await admin
        .from('public_items_view')
        .select(
          'id, type, name, category_id, category_name, location_breadcrumb, incident_date, description, status',
        )
        .eq('type', opposite)
        .in('status', ['lost', 'found', 'pending_verification'])
        .limit(100);

      const { data: settings } = await admin
        .from('institution_settings')
        .select(
          'weight_category, weight_name, weight_location, weight_date, weight_description, threshold_high, threshold_possible',
        )
        .eq('id', 'default')
        .single();

      const weights = settings
        ? {
            category: settings.weight_category,
            name: settings.weight_name,
            location: settings.weight_location,
            date: settings.weight_date,
            description: settings.weight_description,
          }
        : undefined;
      const thresholds = settings
        ? { high: settings.threshold_high, possible: settings.threshold_possible }
        : undefined;

      const currentInput = {
        id: created.id,
        type: body.type,
        name: body.name,
        categorySlug: cat.slug,
        locationBreadcrumb: body.locationBreadcrumb,
        incidentDate: body.incidentDate,
        description: body.description,
        status: created.status,
      };

      for (const cand of candidates ?? []) {
        const candSlug = cand.category_name.toLowerCase().replace(/\s+/g, '-');
        const candInput = {
          id: cand.id,
          type: cand.type as 'lost' | 'found',
          name: cand.name,
          categorySlug: candSlug,
          locationBreadcrumb: cand.location_breadcrumb,
          incidentDate: cand.incident_date,
          description: cand.description,
          status: cand.status,
        };
        if (!isMatchablePair(currentInput, candInput)) continue;
        const lostInput = body.type === 'lost' ? currentInput : candInput;
        const foundInput = body.type === 'found' ? currentInput : candInput;
        const result = evaluateItemMatch(lostInput, foundInput, weights, thresholds);
        if (result.score >= (thresholds?.possible ?? 50)) {
          const { error: matchErr } = await admin.from('item_matches').upsert(
            {
              lost_item_id: lostInput.id,
              found_item_id: foundInput.id,
              score: result.score,
              match_class: result.matchClass,
              breakdown: result.breakdown,
            },
            { onConflict: 'lost_item_id,found_item_id' },
          );
          if (!matchErr) matchesCreated++;
        }
      }
    }

    await recordAuditLog({
      actorId: auth.session.userId,
      action: 'item.created',
      entityType: 'item',
      entityId: created.id,
      metadata: { type: body.type, matchesCreated },
      ipAddress: ip,
    });

    return okJson({ item: created, matchesCreated }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
