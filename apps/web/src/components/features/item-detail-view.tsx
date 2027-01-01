'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Calendar, Flag, Lock, MapPin, ShieldCheck, Tag } from 'lucide-react';
import { canClaimItem } from '@campus/shared';
import {
  abuseReportSchema,
  claimSubmissionSchema,
  type AbuseReportValues,
  type ClaimSubmissionValues,
} from '@campus/validation';
import { useDevStore } from '@/dev/dev-store';
import { ItemPlaceholder } from '@/components/illustrations/item-placeholder';
import { ActivityTimeline } from '@/components/features/activity-timeline';
import { MatchBadge } from '@/components/features/match-badge';
import { MatchBreakdown } from '@/components/features/match-breakdown';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  EmptyState,
  Label,
  Select,
  StatusBadge,
  Textarea,
  useToast,
} from '@/components/ui';

export function ItemDetailView({
  id,
  browseBasePath = '/browse',
}: {
  id: string;
  browseBasePath?: string;
}) {
  const { items, matches, submitClaim, submitAbuseReport } = useDevStore();
  const { pushToast } = useToast();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [claimOpen, setClaimOpen] = useState(false);
  const [abuseOpen, setAbuseOpen] = useState(false);
  const [claimSubmittedId, setClaimSubmittedId] = useState<string | null>(null);

  const item = items.find((i) => i.id === id);

  const claimForm = useForm<ClaimSubmissionValues>({
    resolver: zodResolver(claimSubmissionSchema),
    mode: 'onChange',
    defaultValues: { ownershipProof: '', extraProof: '', confirmTruth: false },
  });

  const abuseForm = useForm<AbuseReportValues>({
    resolver: zodResolver(abuseReportSchema),
    defaultValues: { reason: 'suspicious_activity', details: '' },
  });

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Item listing not found"
          description="This report may have been withdrawn, expired, or removed."
          action={
            <Link href={browseBasePath}>
              <Button variant="primary">Back to Browse</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const relatedMatch = matches.find((m) => m.foundItemId === item.id || m.lostItemId === item.id);
  const activeImage = item.images[selectedImageIdx]?.publicUrl;
  const claimEligibility = canClaimItem(item);

  const locationParts = item.locationBreadcrumb
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const displayCampus = item.campus ?? locationParts[0] ?? '—';
  const displaySpecificLocation = item.specificLocation ?? locationParts[1] ?? item.locationName;
  const displayAdditionalDetails =
    item.locationDetails ?? (locationParts.length > 2 ? locationParts.slice(2).join(' / ') : null);

  const onClaimSubmit = (values: ClaimSubmissionValues) => {
    if (!claimEligibility.allowed) {
      pushToast({
        title: 'Item cannot be claimed',
        description: claimEligibility.reason,
        tone: 'error',
      });
      return;
    }
    try {
      const claim = submitClaim(item.id, values.ownershipProof, values.extraProof);
      setClaimSubmittedId(claim.id);
      setClaimOpen(false);
      claimForm.reset();
      pushToast({
        title: 'Claim submitted for staff review',
        description: `Reference ID: ${claim.id}`,
        tone: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Could not submit claim',
        description: err instanceof Error ? err.message : 'Item is not open for claims.',
        tone: 'error',
      });
    }
  };

  const onAbuseSubmit = (values: AbuseReportValues) => {
    submitAbuseReport(item.id, values.reason, values.details);
    setAbuseOpen(false);
    abuseForm.reset();
    pushToast({
      title: 'Report sent to moderation queue',
      description: 'Campus staff will review this listing.',
      tone: 'info',
    });
  };

  const timeline = [
    {
      id: 't1',
      title: item.type === 'found' ? 'Found item reported' : 'Lost item reported',
      description: `Logged at ${displaySpecificLocation} (${displayCampus}).`,
      timestamp: item.incidentDate,
      completed: true,
    },
    ...(relatedMatch
      ? [
          {
            id: 't2',
            title: `Potential match detected (${relatedMatch.score}%)`,
            description: 'Matched automatically using category, title, location, and date rules.',
            timestamp: relatedMatch.createdAt.slice(0, 10),
            completed: true,
          },
        ]
      : []),
    ...(item.status === 'claim_requested' ||
    item.status === 'ready_for_collection' ||
    item.status === 'returned'
      ? [
          {
            id: 't3',
            title: 'Ownership claim under review',
            description: 'A student submitted verification proof for staff review.',
            timestamp: item.updatedAt.slice(0, 10),
            active: item.status === 'claim_requested',
            completed: item.status !== 'claim_requested',
          },
        ]
      : []),
    ...(item.status === 'returned'
      ? [
          {
            id: 't4',
            title: 'Item returned to owner',
            description: 'Handover verified and recorded by staff.',
            timestamp: item.updatedAt.slice(0, 10),
            completed: true,
          },
        ]
      : []),
  ];

  const backHref = item.type === 'found' ? `${browseBasePath}/found` : `${browseBasePath}/lost`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-main transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {item.type === 'found' ? 'Found' : 'Lost'} Items
        </Link>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-mono text-text-muted">
          {item.id}
        </span>
      </div>

      {claimSubmittedId && (
        <Alert tone="success" title="Claim submitted">
          Your claim <span className="font-semibold">{claimSubmittedId}</span> is waiting for staff
          verification. Track updates in{' '}
          <Link href={`/my-claims/${claimSubmittedId}`} className="font-semibold underline">
            My Claims
          </Link>
          .
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: Gallery & Public description */}
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-[16/10] w-full bg-surface-subtle">
              {activeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={activeImage} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <ItemPlaceholder
                  categorySlug={item.categoryName.toLowerCase().replace(/\s+/g, '-')}
                />
              )}
            </div>
            {item.images.length > 1 && (
              <div className="flex gap-2 border-t border-border p-3 overflow-x-auto">
                {item.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIdx(i)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border cursor-pointer ${
                      i === selectedImageIdx
                        ? 'border-accent ring-2 ring-accent/30'
                        : 'border-border'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.publicUrl}
                      alt={img.altText}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Public Description</CardTitle>
              <CardDescription>
                Private identifying marks are kept hidden and checked only by authorized staff.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-text-main leading-relaxed">{item.description}</p>
              <Alert tone="info" title="Ownership protection active">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Hidden verification clues are never displayed on this public page.
                </span>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
              <CardDescription>Public-safe milestones for this listing.</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityTimeline entries={timeline} />
            </CardContent>
          </Card>
        </div>

        {/* Right: Metadata, Actions, Match Breakdown */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-text-muted uppercase">
                  {item.type}
                </span>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-text-main">{item.name}</h1>

              <dl className="space-y-3 text-sm border-y border-border py-4">
                <div className="flex items-center gap-2.5">
                  <Tag className="h-4 w-4 text-secondary shrink-0" aria-hidden="true" />
                  <dt className="text-text-muted w-28 shrink-0">Category</dt>
                  <dd className="font-medium text-text-main">{item.categoryName}</dd>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 text-secondary shrink-0" aria-hidden="true" />
                  <dt className="text-text-muted w-28 shrink-0">Campus</dt>
                  <dd className="font-medium text-text-main">{displayCampus}</dd>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                  <dt className="text-text-muted w-28 shrink-0">Specific Location</dt>
                  <dd className="font-medium text-text-main">{displaySpecificLocation}</dd>
                </div>
                {displayAdditionalDetails && (
                  <div className="flex items-start gap-2.5">
                    <span className="w-4 shrink-0" aria-hidden="true" />
                    <dt className="text-text-muted w-28 shrink-0">Details</dt>
                    <dd className="font-medium text-text-main">{displayAdditionalDetails}</dd>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-secondary shrink-0" aria-hidden="true" />
                  <dt className="text-text-muted w-28 shrink-0">Date</dt>
                  <dd className="font-medium text-text-main">
                    {item.incidentDate}
                    {item.approximateTime ? ` · ~${item.approximateTime}` : ''}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5">
                {claimEligibility.allowed ? (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => setClaimOpen(true)}
                  >
                    <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                    Claim This Item
                  </Button>
                ) : (
                  <Alert tone="info" title="Claims unavailable">
                    {claimEligibility.reason}
                  </Alert>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-text-muted"
                  onClick={() => setAbuseOpen(true)}
                >
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  Report this listing
                </Button>
              </div>
            </CardContent>
          </Card>

          {relatedMatch && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>Match Factor Breakdown</CardTitle>
                  <MatchBadge score={relatedMatch.score} matchClass={relatedMatch.matchClass} />
                </div>
                <CardDescription>
                  Shown because you have a related report in this category and location.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MatchBreakdown breakdown={relatedMatch.breakdown} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Claim Dialog */}
      <Dialog
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        title="Claim This Item"
        description="Share private details only the rightful owner would know. Staff will verify your answer before approving pickup."
      >
        <form onSubmit={claimForm.handleSubmit(onClaimSubmit)} className="space-y-4">
          <Alert tone="info">
            Verification protects students from false claims. Once approved, bring your campus photo
            ID to collect the item.
          </Alert>
          <div>
            <Label htmlFor="claim-proof" required>
              Private Identifying Details
            </Label>
            <Textarea
              id="claim-proof"
              placeholder="Describe unique stickers, scratches, contents inside, serial digits, or marks..."
              hasError={Boolean(claimForm.formState.errors.ownershipProof)}
              className="mt-1.5"
              {...claimForm.register('ownershipProof')}
            />
            {claimForm.formState.errors.ownershipProof && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {claimForm.formState.errors.ownershipProof.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="claim-extra">Optional Extra Proof</Label>
            <Textarea
              id="claim-extra"
              rows={2}
              placeholder="Receipt date, purchase location, or other context"
              className="mt-1.5"
              {...claimForm.register('extraProof')}
            />
          </div>
          <Checkbox
            id="claim-truth"
            label="I confirm this item belongs to me and the information above is accurate."
            {...claimForm.register('confirmTruth')}
          />
          {claimForm.formState.errors.confirmTruth && (
            <p role="alert" className="text-xs text-error-text">
              {claimForm.formState.errors.confirmTruth.message}
            </p>
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setClaimOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!claimForm.formState.isValid}>
              Submit Claim
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Abuse Report Dialog */}
      <Dialog
        open={abuseOpen}
        onClose={() => setAbuseOpen(false)}
        title="Report This Listing"
        description="Flag suspicious or misleading listings for campus moderation staff."
      >
        <form onSubmit={abuseForm.handleSubmit(onAbuseSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="abuse-reason" required>
              Reason
            </Label>
            <Select id="abuse-reason" className="mt-1.5" {...abuseForm.register('reason')}>
              <option value="fake_listing">Fake listing</option>
              <option value="spam">Spam</option>
              <option value="inappropriate_photo">Inappropriate photo</option>
              <option value="suspicious_activity">Suspicious activity</option>
              <option value="misleading_information">Misleading information</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="abuse-details">Additional details</Label>
            <Textarea
              id="abuse-details"
              rows={3}
              placeholder="Briefly explain why this listing needs review..."
              className="mt-1.5"
              {...abuseForm.register('details')}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setAbuseOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
