import type { ItemStatus, UserRole } from '@campus/types';

/**
 * Allowed item status transitions enforced on the server (and mirrored in Phase 3 DB checks).
 * Students may NEVER transition an item to `returned`.
 */
export const ALLOWED_ITEM_TRANSITIONS: Record<ItemStatus, readonly ItemStatus[]> = {
  lost: ['claim_requested', 'expired'],
  found: ['pending_verification', 'claim_requested', 'expired'],
  pending_verification: ['found', 'claim_requested', 'rejected', 'expired'],
  claim_requested: ['verified', 'rejected', 'found', 'lost'],
  verified: ['ready_for_collection', 'rejected'],
  ready_for_collection: ['returned', 'found', 'expired'],
  returned: [],
  rejected: ['found', 'pending_verification', 'expired'],
  expired: ['found', 'lost'],
};

const STAFF_ONLY_TARGETS: readonly ItemStatus[] = [
  'pending_verification',
  'verified',
  'ready_for_collection',
  'returned',
  'rejected',
];

export function canTransitionItemStatus(
  from: ItemStatus,
  to: ItemStatus,
  actorRole: UserRole,
): { allowed: boolean; reason?: string } {
  if (from === to) {
    return { allowed: false, reason: 'Item is already in this status.' };
  }

  const nextStatuses = ALLOWED_ITEM_TRANSITIONS[from];
  if (!nextStatuses.includes(to)) {
    return {
      allowed: false,
      reason: `Transition from "${from}" to "${to}" is not permitted.`,
    };
  }

  if (actorRole === 'student' && STAFF_ONLY_TARGETS.includes(to)) {
    return {
      allowed: false,
      reason: `Only authorized staff can set status to "${to}".`,
    };
  }

  return { allowed: true };
}
