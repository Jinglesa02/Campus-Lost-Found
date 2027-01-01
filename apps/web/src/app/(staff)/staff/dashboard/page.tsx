'use client';

import Link from 'next/link';
import { Archive, Box, CheckCircle2, ClipboardList, Flag } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusBadge,
} from '@/components/ui';

export default function StaffDashboardPage() {
  const { claims, deposits, items, abuseReports } = useDevStore();

  const pendingClaims = claims.filter((c) => ['pending', 'more_info_requested'].includes(c.status));
  const awaitingDeposit = deposits.filter((d) => d.status === 'pending_deposit');
  const readyForCollection = claims.filter((c) => c.status === 'ready_for_collection');
  const unclaimed = items.filter(
    (i) => i.status === 'expired' || i.depositStatus === 'transferred_central',
  );
  const openFlags = abuseReports.filter((r) => r.status === 'open' || r.status === 'reviewing');

  const stats = [
    {
      label: 'Pending Claims',
      value: pendingClaims.length,
      href: '/staff/claims',
      icon: ClipboardList,
      tone: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Awaiting Deposit',
      value: awaitingDeposit.length,
      href: '/staff/deposits',
      icon: Box,
      tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Ready for Collection',
      value: readyForCollection.length,
      href: '/staff/handovers',
      icon: CheckCircle2,
      tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Unclaimed Items',
      value: unclaimed.length,
      href: '/staff/unclaimed',
      icon: Archive,
      tone: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Suspicious Reports',
      value: openFlags.length,
      href: '/staff/moderation',
      icon: Flag,
      tone: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Staff Operations</h1>
        <p className="mt-1 text-sm text-text-muted">
          Review ownership claims, track physical deposits, record ID-verified handovers, and
          moderate listings.
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href}>
              <Card className="portal-card-hover h-full">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-text-muted leading-snug">
                      {s.label}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${s.tone}`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="text-2xl font-bold tracking-tight text-text-main tabular-nums">
                    {s.value}
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Claims Needing Attention</CardTitle>
              <CardDescription>Verify proof side-by-side with sealed details.</CardDescription>
            </div>
            <Link href="/staff/claims">
              <Button variant="outline" size="sm">
                Open Queue
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingClaims.map((claim) => {
              const item = items.find((i) => i.id === claim.itemId);
              return (
                <Link
                  key={claim.id}
                  href={`/staff/claims/${claim.id}`}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border p-3.5 hover:bg-surface-subtle/60"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-text-muted">{claim.id}</p>
                    <p className="text-sm font-semibold text-text-main truncate">
                      {item?.name ?? claim.itemId}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-accent">Review →</span>
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Inventory</CardTitle>
              <CardDescription>Active lost and found items logged on campus.</CardDescription>
            </div>
            <Link href="/staff/items">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-main truncate">{item.name}</p>
                  <p className="text-xs text-text-muted">{item.locationName}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
