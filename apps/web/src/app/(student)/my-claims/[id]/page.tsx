'use client';

import { use } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, QrCode } from 'lucide-react';
import { claimInfoResponseSchema } from '@campus/validation';
import { SITE_CONFIG } from '@/lib/site-config';
import { useDevStore } from '@/dev/dev-store';
import { ActivityTimeline } from '@/components/features/activity-timeline';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Label,
  Textarea,
  useToast,
} from '@/components/ui';

const QR_FLAG_ENABLED = process.env.NEXT_PUBLIC_ENABLE_QR_HANDOVER === 'true';

export default function MyClaimDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { claims, items, claimLogs, respondClaimInfo } = useDevStore();
  const { pushToast } = useToast();

  const claim = claims.find((c) => c.id === id);
  const form = useForm<{ message: string }>({
    resolver: zodResolver(claimInfoResponseSchema),
    defaultValues: { message: '' },
  });

  if (!claim) {
    return (
      <EmptyState
        title="Claim not found"
        description="That claim reference could not be found."
        action={
          <Link href="/my-claims">
            <Button variant="primary">Back to My Claims</Button>
          </Link>
        }
      />
    );
  }

  const item = items.find((i) => i.id === claim.itemId);
  const logs = claimLogs.filter((l) => l.claimId === claim.id);

  const stageDone = (targets: string[]) => targets.includes(claim.status);

  const timeline = [
    {
      id: 'st-1',
      title: 'Submitted',
      description: 'Ownership proof received.',
      timestamp: claim.createdAt.slice(0, 10),
      completed: true,
    },
    {
      id: 'st-2',
      title: 'Under review',
      description: 'Staff checking proof against sealed details.',
      timestamp: claim.updatedAt.slice(0, 10),
      completed: stageDone(['approved', 'ready_for_collection', 'returned', 'rejected']),
      active: claim.status === 'pending',
    },
    {
      id: 'st-3',
      title: 'More information requested',
      description:
        claim.status === 'more_info_requested'
          ? 'Action needed from you below.'
          : 'Completed if requested by staff.',
      timestamp: claim.status === 'more_info_requested' ? claim.updatedAt.slice(0, 10) : '—',
      active: claim.status === 'more_info_requested',
      completed: stageDone(['approved', 'ready_for_collection', 'returned']),
    },
    {
      id: 'st-4',
      title: claim.status === 'rejected' ? 'Rejected' : 'Approved',
      description: claim.rejectionReason ?? 'Decision recorded by staff.',
      timestamp: claim.reviewedAt ? claim.reviewedAt.slice(0, 10) : '—',
      completed: stageDone(['approved', 'ready_for_collection', 'returned']),
    },
    {
      id: 'st-5',
      title: 'Ready for collection',
      description: `Bring campus photo ID to ${SITE_CONFIG.contact.deskLocation}.`,
      timestamp: stageDone(['ready_for_collection', 'returned'])
        ? claim.updatedAt.slice(0, 10)
        : '—',
      active: claim.status === 'ready_for_collection',
      completed: claim.status === 'returned',
    },
    {
      id: 'st-6',
      title: 'Collected',
      description: 'Handover verified and digital receipt issued.',
      timestamp: claim.status === 'returned' ? claim.updatedAt.slice(0, 10) : '—',
      completed: claim.status === 'returned',
    },
  ];

  const onRespond = (values: { message: string }) => {
    respondClaimInfo(claim.id, values.message);
    form.reset();
    pushToast({ title: 'Response sent to staff', tone: 'success' });
  };

  return (
    <div className="space-y-6">
      <Link
        href="/my-claims"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-main"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Claims
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-mono text-text-muted">{claim.id}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">
            {item?.name ?? claim.itemId}
          </h1>
        </div>
        <Badge
          tone={
            claim.status === 'rejected'
              ? 'error'
              : claim.status === 'returned'
                ? 'success'
                : 'accent'
          }
        >
          {claim.status.replace(/_/g, ' ')}
        </Badge>
      </div>

      {claim.status === 'ready_for_collection' && (
        <Alert tone="success" title="Collection Instructions">
          Visit the Lost &amp; Found Desk at <strong>{SITE_CONFIG.contact.deskLocation}</strong> (
          {SITE_CONFIG.contact.hours}) with your physical campus photo ID. Quote reference{' '}
          <strong>{claim.id}</strong>.
        </Alert>
      )}

      {claim.status === 'rejected' && claim.rejectionReason && (
        <Alert tone="error" title="Claim Rejected">
          Staff reason: {claim.rejectionReason}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Verification Timeline</CardTitle>
            <CardDescription>Live progress from submission to handover.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline entries={timeline} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Staff Response &amp; Proof</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[var(--radius-md)] bg-surface-subtle p-3.5 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Your submitted proof
                </p>
                <p className="mt-1 text-text-main">{claim.ownershipProof}</p>
              </div>

              {logs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Updates
                  </p>
                  {logs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-[var(--radius-md)] border border-border p-3 text-xs"
                    >
                      <p className="font-medium text-text-main capitalize">
                        {l.action.replace(/_/g, ' ')}
                      </p>
                      {l.note && <p className="mt-0.5 text-text-muted">{l.note}</p>}
                    </div>
                  ))}
                </div>
              )}

              {claim.status === 'more_info_requested' && (
                <form
                  onSubmit={form.handleSubmit(onRespond)}
                  className="space-y-3 pt-2 border-t border-border"
                >
                  <Label htmlFor="info-resp" required>
                    Provide requested information
                  </Label>
                  <Textarea
                    id="info-resp"
                    rows={3}
                    placeholder="Add the extra proof requested by campus staff..."
                    hasError={Boolean(form.formState.errors.message)}
                    {...form.register('message')}
                  />
                  {form.formState.errors.message && (
                    <p role="alert" className="text-xs text-error-text">
                      {form.formState.errors.message.message}
                    </p>
                  )}
                  <Button type="submit" variant="primary" className="w-full">
                    Send Response
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Release 3 QR Handover slot hidden behind feature flag */}
          {QR_FLAG_ENABLED && claim.status === 'ready_for_collection' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
                  QR Handover Token
                </CardTitle>
                <CardDescription>Always paired with campus ID verification.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center py-6">
                <div className="h-36 w-36 rounded-[var(--radius-md)] border border-dashed border-border-strong bg-surface-subtle flex items-center justify-center text-xs text-text-muted text-center px-3">
                  QR token active in Release 3
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
