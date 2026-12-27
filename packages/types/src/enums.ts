export const USER_ROLES = ['student', 'staff', 'super_admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ITEM_TYPES = ['lost', 'found'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_STATUSES = [
  'lost',
  'found',
  'pending_verification',
  'claim_requested',
  'verified',
  'ready_for_collection',
  'returned',
  'rejected',
  'expired',
] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const CLAIM_STATUSES = [
  'pending',
  'more_info_requested',
  'approved',
  'rejected',
  'ready_for_collection',
  'returned',
  'withdrawn',
] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const MATCH_CLASSES = ['high', 'possible', 'low'] as const;
export type MatchClass = (typeof MATCH_CLASSES)[number];

export const DEPOSIT_STATUSES = [
  'not_required',
  'pending_deposit',
  'deposited',
  'transferred_central',
  'returned_to_owner',
  'disposed',
] as const;
export type DepositStatus = (typeof DEPOSIT_STATUSES)[number];

export const MODERATION_STATUSES = ['open', 'reviewing', 'resolved', 'dismissed'] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export const NOTIFICATION_CHANNELS = ['in_app', 'email', 'push'] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_EVENTS = [
  'registration',
  'verification',
  'report_submitted',
  'potential_match',
  'new_claim',
  'claim_approved',
  'claim_rejected',
  'more_info_requested',
  'ready_for_collection',
  'handover_completed',
  'expiry_reminder',
] as const;
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];

export const STAFF_PERMISSION_KEYS = [
  'can_verify_claims',
  'can_manage_deposits',
  'can_manage_handovers',
  'can_manage_unclaimed',
  'can_moderate',
] as const;
export type StaffPermissionKey = (typeof STAFF_PERMISSION_KEYS)[number];
