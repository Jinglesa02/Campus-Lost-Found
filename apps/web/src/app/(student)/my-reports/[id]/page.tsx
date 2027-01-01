'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import { ActivityTimeline } from '@/components/features/activity-timeline';
import { MatchBadge } from '@/components/features/match-badge';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  useToast,
} from '@/components/ui';

export default function MyReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { items, matches, withdrawItem } = useDevStore();
  const { pushToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const item = items.find((i) => i.id === id);
  if (!item) {
    return (
      <EmptyState
        title="Report not found"
        description="We could not locate that report ID."
        action={
          <Link href="/my-reports">
            <Button variant="primary">Back to My Reports</Button>
          </Link>
        }
      />
    );
  }

  const relatedMatches = matches.filter(
    (m) => m.lostItemId === item.id || m.foundItemId === item.id,
  );

  return (
    <div className="space-y-6">
      <Link
        href="/my-reports"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-main"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Reports
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-mono text-text-muted">{item.id}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">{item.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            <span className="text-xs text-text-muted">
              {item.campus && item.specificLocation
                ? `${item.campus} · ${item.specificLocation}${item.locationDetails ? ` (${item.locationDetails})` : ''}`
                : item.locationBreadcrumb}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/report/${item.type}`}>
            <Button variant="outline" size="sm">
              Edit Report (Preview)
            </Button>
          </Link>
          {item.status !== 'returned' && item.status !== 'expired' && (
            <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Withdraw
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status History</CardTitle>
            <CardDescription>Full lifecycle timeline for this report.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline
              entries={[
                {
                  id: 's1',
                  title: 'Report created',
                  description: `Submitted as a ${item.type} item.`,
                  timestamp: item.createdAt.slice(0, 10),
                  completed: true,
                },
                {
                  id: 's2',
                  title: `Current status: ${item.status.replace(/_/g, ' ')}`,
                  timestamp: item.updatedAt.slice(0, 10),
                  active: item.status !== 'returned',
                  completed: item.status === 'returned',
                },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Potential Matches ({relatedMatches.length})</CardTitle>
            <CardDescription>
              Compatible listings discovered by the matching engine.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {relatedMatches.length === 0 ? (
              <p className="text-sm text-text-muted">
                No matches detected yet. We&apos;ll notify you immediately if a similar listing is
                submitted.
              </p>
            ) : (
              relatedMatches.map((m) => {
                const otherId = m.lostItemId === item.id ? m.foundItemId : m.lostItemId;
                const other = items.find((i) => i.id === otherId);
                if (!other) return null;
                return (
                  <Link
                    key={m.id}
                    href={`/dashboard/items/${other.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/80 p-3.5 transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-main truncate">{other.name}</p>
                      <p className="text-xs text-text-muted">{other.locationName}</p>
                    </div>
                    <MatchBadge score={m.score} matchClass={m.matchClass} />
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        destructive
        title="Withdraw this report?"
        description="It will be marked expired and removed from matching."
        confirmLabel="Withdraw"
        onConfirm={() => {
          withdrawItem(item.id);
          pushToast({ title: 'Report withdrawn', tone: 'info' });
        }}
      />
    </div>
  );
}
