'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Lock, MessageSquareMore, XCircle } from 'lucide-react';
import type { ItemPrivateDetails } from '@campus/types';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  EmptyState,
  Label,
  Textarea,
  useToast,
} from '@/components/ui';

export default function StaffClaimReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { claims, items, users, reviewClaim } = useDevStore();
  const { pushToast } = useToast();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [note, setNote] = useState('');
  const [privateDetails, setPrivateDetails] = useState<ItemPrivateDetails | null>(null);
  const [privateError, setPrivateError] = useState<string | null>(null);

  const claim = claims.find((c) => c.id === id);

  useEffect(() => {
    let active = true;
    setPrivateDetails(null);
    setPrivateError(null);
    fetch(`/api/v1/staff/claims/${encodeURIComponent(id)}`)
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          data?: { privateDetails?: ItemPrivateDetails | null };
          error?: { message?: string };
        } | null;
        if (!active) return;
        if (!res.ok || !json?.ok) {
          setPrivateError(
            json?.error?.message ?? 'Authorized staff verification required to view sealed details.',
          );
          return;
        }
        setPrivateDetails(json.data?.privateDetails ?? null);
      })
      .catch(() => {
        if (active) setPrivateError('Could not load sealed verification details.');
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (!claim) {
    return (
      <EmptyState
        title="Claim not found"
        description="That claim ID is not in the queue."
        action={
          <Link href="/staff/claims">
            <Button variant="primary">Back to Queue</Button>
          </Link>
        }
      />
    );
  }

  const item = items.find((i) => i.id === claim.itemId);
  const claimant = users.find((u) => u.id === claim.claimantId);

  return (
    <div className="space-y-6">
      <Link
        href="/staff/claims"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-main"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Claims Queue
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-text-muted">{claim.id}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">
            Claim Review — {item?.name ?? claim.itemId}
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Claimant: <strong>{claimant?.fullName ?? 'Student'}</strong> ({claimant?.email}) · ID{' '}
            {claimant?.institutionalId ?? '—'}
          </p>
        </div>
        <Badge
          tone={
            claim.status === 'rejected'
              ? 'error'
              : claim.status === 'ready_for_collection' || claim.status === 'returned'
                ? 'success'
                : 'warning'
          }
        >
          {claim.status.replace(/_/g, ' ')}
        </Badge>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Claimant Submitted Proof</CardTitle>
            <CardDescription>
              Information provided by {claimant?.fullName ?? 'the student'}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-[var(--radius-md)] bg-surface-subtle p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                Ownership Proof
              </p>
              <p className="mt-1.5 text-text-main leading-relaxed">{claim.ownershipProof}</p>
            </div>
            {claim.additionalInfo && (
              <div className="rounded-[var(--radius-md)] border border-border p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Additional Information
                </p>
                <p className="mt-1.5 text-text-main">{claim.additionalInfo}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Visually distinct Staff-Only hidden details panel */}
        <Card className="border-warning/60 bg-warning-surface/40">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-primary text-white">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle>Hidden Identifying Details</CardTitle>
                  <CardDescription>Access to this panel is logged for audit.</CardDescription>
                </div>
              </div>
              <Badge tone="warning">Staff only</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {privateError ? (
              <Alert tone="error">{privateError}</Alert>
            ) : privateDetails ? (
              <>
                <div className="rounded-[var(--radius-md)] bg-surface border border-border p-3.5">
                  <p className="text-xs font-semibold text-text-muted">Identifying Marks</p>
                  <p className="mt-1 text-text-main">{privateDetails.identifyingMarks ?? '—'}</p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-surface border border-border p-3.5">
                  <p className="text-xs font-semibold text-text-muted">Stickers / Scratches</p>
                  <p className="mt-1 text-text-main">{privateDetails.stickersOrScratches ?? '—'}</p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-surface border border-border p-3.5">
                  <p className="text-xs font-semibold text-text-muted">
                    Engraving / Serial Snippet
                  </p>
                  <p className="mt-1 text-text-main">
                    {privateDetails.engravingOrSerialSnippet ?? '—'}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-surface border border-border p-3.5">
                  <p className="text-xs font-semibold text-text-muted">Hidden Contents</p>
                  <p className="mt-1 text-text-main">{privateDetails.hiddenContents ?? '—'}</p>
                </div>
                <Alert tone="info">
                  Storage note: {privateDetails.additionalStaffNotes ?? 'Check desk log.'}
                </Alert>
              </>
            ) : (
              <p className="text-text-muted">No sealed details recorded for this dev item.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Action Bar */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="text-xs text-text-muted">
            Every decision is recorded in <code>claim_verification_logs</code> and{' '}
            <code>audit_logs</code> (Phase 3).
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" onClick={() => setInfoOpen(true)}>
              <MessageSquareMore className="h-4 w-4" aria-hidden="true" />
              Request More Info
            </Button>
            <Button variant="danger" onClick={() => setRejectOpen(true)}>
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Reject Claim
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                reviewClaim(claim.id, 'approve', 'Verified against sealed details.');
                pushToast({
                  title: 'Claim approved & ready for collection',
                  description: 'Student notified with collection instructions.',
                  tone: 'success',
                });
              }}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Approve Claim
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={infoOpen} onClose={() => setInfoOpen(false)} title="Request More Information">
        <div className="space-y-4">
          <div>
            <Label htmlFor="req-info" required>
              Message to claimant
            </Label>
            <Textarea
              id="req-info"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ask for a specific detail without revealing the hidden answer..."
              className="mt-1.5"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setInfoOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={note.trim().length < 5}
              onClick={() => {
                reviewClaim(claim.id, 'request_info', note.trim());
                setNote('');
                setInfoOpen(false);
                pushToast({ title: 'Information requested from claimant', tone: 'info' });
              }}
            >
              Send Request
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Claim"
        description="A reason is required and logged for transparency."
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="rej-reason" required>
              Rejection reason
            </Label>
            <Textarea
              id="rej-reason"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain why ownership could not be verified..."
              className="mt-1.5"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={note.trim().length < 5}
              onClick={() => {
                reviewClaim(claim.id, 'reject', note.trim());
                setNote('');
                setRejectOpen(false);
                pushToast({ title: 'Claim rejected', tone: 'info' });
              }}
            >
              Confirm Reject
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
