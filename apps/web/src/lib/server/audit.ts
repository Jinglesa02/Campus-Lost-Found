import 'server-only';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export interface AuditPayload {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

/**
 * Records sensitive actions inside immutable `audit_logs`.
 * Never log private identifying details or credentials in metadata.
 */
export async function recordAuditLog(payload: AuditPayload): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin.from('audit_logs').insert({
    actor_id: payload.actorId,
    action: payload.action,
    entity_type: payload.entityType,
    entity_id: payload.entityId ?? null,
    metadata: payload.metadata ?? {},
    ip_address: payload.ipAddress ?? null,
  });
}
