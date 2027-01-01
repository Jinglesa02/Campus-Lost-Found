import type {
  ClaimStatus,
  DepositStatus,
  ItemStatus,
  ItemType,
  MatchClass,
  ModerationStatus,
  NotificationChannel,
  NotificationEvent,
  StaffPermissionKey,
  UserRole,
} from './enums';

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}

export interface SoftDeletable {
  deletedAt: string | null;
}

export interface Profile extends Timestamps {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  departmentId: string | null;
  institutionalId: string | null;
  avatarUrl: string | null;
  phone: string | null;
  emailVerified: boolean;
}

export interface Department extends Timestamps, SoftDeletable {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface CampusLocation extends Timestamps, SoftDeletable {
  id: string;
  name: string;
  parentId: string | null;
  buildingCode: string | null;
  description: string | null;
  isActive: boolean;
}

export interface Category extends Timestamps, SoftDeletable {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  requiresDeposit: boolean;
  isActive: boolean;
}

export interface ItemImage {
  id: string;
  itemId: string;
  storagePath: string;
  publicUrl: string;
  altText: string;
  sortOrder: number;
  createdAt: string;
}

/**
 * Public-safe item representation.
 * CRITICAL: Never add private/hidden identifying fields to this DTO.
 */
export interface PublicItemDTO extends Timestamps {
  id: string;
  type: ItemType;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  locationId: string;
  locationName: string;
  locationBreadcrumb: string;
  campus?: string;
  specificLocation?: string;
  locationDetails?: string | null;
  incidentDate: string;
  approximateTime: string | null;
  status: ItemStatus;
  depositStatus: DepositStatus;
  expiresAt: string;
  images: ItemImage[];
  reporterDisplayName: string;
  isOwner?: boolean;
}

/**
 * Isolated hidden identifying details table representation.
 * Accessible ONLY to authorized staff (can_verify_claims) and super_admin.
 */
export interface ItemPrivateDetails extends Timestamps {
  id: string;
  itemId: string;
  identifyingMarks: string | null;
  stickersOrScratches: string | null;
  engravingOrSerialSnippet: string | null;
  hiddenContents: string | null;
  additionalStaffNotes: string | null;
}

/**
 * Staff-only item detail payload extending the public DTO with isolated private details.
 * Never return this type from public endpoints.
 */
export interface StaffItemDetailDTO extends PublicItemDTO {
  reporterId: string;
  reporterEmail: string;
  privateDetails: ItemPrivateDetails | null;
  storageLocation: string | null;
}

export interface MatchFactorBreakdown {
  categoryScore: number;
  nameScore: number;
  locationScore: number;
  dateScore: number;
  descriptionScore: number;
  reasons: string[];
}

export interface ItemMatch extends Timestamps {
  id: string;
  lostItemId: string;
  foundItemId: string;
  score: number;
  matchClass: MatchClass;
  breakdown: MatchFactorBreakdown;
  notifiedAt: string | null;
}

export interface Claim extends Timestamps, SoftDeletable {
  id: string;
  itemId: string;
  claimantId: string;
  status: ClaimStatus;
  ownershipProof: string;
  additionalInfo: string | null;
  reviewerId: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
}

export interface ClaimVerificationLog {
  id: string;
  claimId: string;
  actorId: string;
  action: 'submitted' | 'info_requested' | 'info_provided' | 'approved' | 'rejected' | 'handover';
  note: string | null;
  createdAt: string;
}

export interface HandoverRecord {
  id: string;
  receiptReference: string;
  itemId: string;
  claimId: string;
  collectorId: string;
  staffId: string;
  idVerificationMethod: string;
  handedOverAt: string;
  result: 'completed' | 'deferred' | 'cancelled';
  notes: string | null;
  createdAt: string;
}

/**
 * Public/collector-safe digital receipt.
 * CRITICAL: Must never include hidden identifying details.
 */
export interface HandoverReceiptDTO {
  receiptReference: string;
  itemName: string;
  itemCategory: string;
  itemDescriptionSummary: string;
  handedOverAt: string;
  verificationStatus: 'verified_and_handed_over';
  staffReference: string;
  collectorName: string;
}

export interface DepositRecord extends Timestamps {
  id: string;
  itemId: string;
  required: boolean;
  status: DepositStatus;
  receivedByStaffId: string | null;
  receivedAt: string | null;
  storageLocation: string | null;
  dispositionNotes: string | null;
}

export interface NotificationItem {
  id: string;
  userId: string;
  event: NotificationEvent;
  channel: NotificationChannel;
  title: string;
  body: string;
  actionUrl: string | null;
  readAt: string | null;
  idempotencyKey: string;
  createdAt: string;
}

export interface NotificationPreference extends Timestamps {
  userId: string;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
  matchAlerts: boolean;
  claimUpdates: boolean;
  expiryReminders: boolean;
}

export interface AbuseReport extends Timestamps {
  id: string;
  itemId: string;
  reporterId: string;
  reason: string;
  details: string | null;
  status: ModerationStatus;
  resolvedByStaffId: string | null;
  resolutionNotes: string | null;
  resolvedAt: string | null;
}

export interface StaffPermission {
  userId: string;
  permission: StaffPermissionKey;
  grantedBy: string;
  grantedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface MatchingWeights {
  category: number;
  name: number;
  location: number;
  date: number;
  description: number;
}

export interface MatchingThresholds {
  high: number;
  possible: number;
}

export interface InstitutionSettings extends Timestamps {
  id: string;
  institutionName: string;
  allowedEmailDomains: string[];
  itemExpiryDays: number;
  expiryReminderDaysBefore: number;
  unclaimedRetentionDays: number;
  matchingWeights: MatchingWeights;
  matchingThresholds: MatchingThresholds;
  mandatoryDepositCategoryIds: string[];
}
