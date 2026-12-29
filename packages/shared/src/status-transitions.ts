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

export const CLAIMABLE_ITEM_STATUSES: readonly ItemStatus[] = ['found'];

/**
 * Only active found reports awaiting claims can receive new ownership claims.
 * Lost items, items pending staff verification, items already claimed/verified/ready/returned/rejected/expired cannot be claimed.
 */
export function canClaimItem(item: { type: 'lost' | 'found'; status: ItemStatus }): {
  allowed: boolean;
  reason?: string;
} {
  if (item.type !== 'found') {
    return {
      allowed: false,
      reason: 'Only found item reports can be claimed. If you found this lost item, submit a Found Report.',
    };
  }
  if (!CLAIMABLE_ITEM_STATUSES.includes(item.status)) {
    const messages: Partial<Record<ItemStatus, string>> = {
      pending_verification:
        'This item is currently pending staff verification and cannot be claimed yet.',
      claim_requested: 'An ownership claim for this item is already under review by staff.',
      verified: 'Ownership for this item has already been verified.',
      ready_for_collection: 'This item is already approved and awaiting pickup by the owner.',
      returned: 'This item has already been returned to its owner.',
      rejected: 'This listing has been rejected and is closed to claims.',
      expired: 'This listing has expired and is closed to claims.',
    };
    return {
      allowed: false,
      reason: messages[item.status] ?? 'This item is not open for claims.',
    };
  }
  return { allowed: true };
}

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
