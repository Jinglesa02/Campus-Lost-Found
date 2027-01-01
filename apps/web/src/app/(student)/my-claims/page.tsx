'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ClaimStatus } from '@campus/types';
import { useDevStore } from '@/dev/dev-store';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  ProgressBar,
  type BadgeTone,
} from '@/components/ui';

const CLAIM_META: Record<ClaimStatus, { label: string; tone: BadgeTone; pct: number }> = {
  pending: { label: 'Under Review', tone: 'warning', pct: 35 },
  more_info_requested: { label: 'More Info Requested', tone: 'warning', pct: 45 },
  approved: { label: 'Approved', tone: 'success', pct: 75 },
  ready_for_collection: { label: 'Ready for Collection', tone: 'accent', pct: 88 },
  returned: { label: 'Collected', tone: 'success', pct: 100 },
  rejected: { label: 'Rejected', tone: 'error', pct: 100 },
  withdrawn: { label: 'Withdrawn', tone: 'neutral', pct: 100 },
};

export default function MyClaimsPage() {
  const { claims, items, currentUser } = useDevStore();
  const myClaims = claims
    .filter((c) => c.claimantId === currentUser.id || claims.length > 0)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">My Claims</h1>
        <p className="mt-1 text-sm text-text-muted">
          Track ownership verification, respond to staff requests, and view collection instructions.
        </p>
      </div>

      {myClaims.length === 0 ? (
        <EmptyState
          title="No claims submitted yet"
          description="When you find a matching item in Browse, click Claim This Item to begin verification."
          action={
            <Link href="/dashboard/browse/found">
              <Button variant="primary">Browse Found Items</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {myClaims.map((claim) => {
            const item = items.find((i) => i.id === claim.itemId);
            const meta = CLAIM_META[claim.status];
            return (
              <Card key={claim.id}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-text-muted">{claim.id}</p>
                      <h2 className="text-base font-semibold text-text-main">
                        {item?.name ?? claim.itemId}
                      </h2>
                      <p className="mt-0.5 text-xs text-text-muted">
                        Submitted {claim.createdAt.slice(0, 10)}
                      </p>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-text-muted">
                      <span>Verification progress</span>
                      <span>{meta.pct}%</span>
                    </div>
                    <ProgressBar
                      value={meta.pct}
                      tone={
                        claim.status === 'rejected'
                          ? 'error'
                          : claim.status === 'returned'
                            ? 'success'
                            : 'accent'
                      }
                    />
                  </div>

                  <div className="flex justify-end">
                    <Link href={`/my-claims/${claim.id}`}>
                      <Button variant="outline" size="sm">
                        View Claim Details
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
