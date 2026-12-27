import type { ItemStatus } from '@campus/types';
import { Badge, type BadgeTone } from './badge';

const STATUS_META: Record<ItemStatus, { label: string; tone: BadgeTone }> = {
  lost: { label: 'Lost', tone: 'error' },
  found: { label: 'Found', tone: 'accent' },
  pending_verification: { label: 'Pending Verification', tone: 'warning' },
  claim_requested: { label: 'Claim Requested', tone: 'warning' },
  verified: { label: 'Verified', tone: 'success' },
  ready_for_collection: { label: 'Ready for Collection', tone: 'accent' },
  returned: { label: 'Returned', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'error' },
  expired: { label: 'Expired', tone: 'neutral' },
};

export interface StatusBadgeProps {
  status: ItemStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone} className={className}>
      {meta.label}
    </Badge>
  );
}
