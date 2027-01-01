'use client';

import { useMemo } from 'react';
import { useDevStore } from '@/dev/dev-store';
import { computeItemAnalytics } from '@/lib/analytics';
import {
  DonutSplitChart,
  HorizontalBarList,
  PairedBarChart,
} from '@/components/features/simple-charts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default function AdminDashboardPage() {
  const { users, items, claims, abuseReports } = useDevStore();

  const { monthlySeries, topCategories } = useMemo(() => computeItemAnalytics(items), [items]);

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const pendingClaims = claims.filter((c) =>
    ['pending', 'more_info_requested'].includes(c.status),
  ).length;
  const approvedClaims = claims.filter((c) =>
    ['approved', 'ready_for_collection'].includes(c.status),
  ).length;
  const returnedItems = items.filter((i) => i.status === 'returned').length;
  const unclaimedItems = items.filter((i) => i.depositStatus === 'transferred_central').length;
  const expiredReports = items.filter((i) => i.status === 'expired').length;
  const suspiciousReports = abuseReports.filter(
    (r) => r.status === 'open' || r.status === 'reviewing',
  ).length;

  const stats = [
    { label: 'Total Users', value: users.length },
    { label: 'Lost Items', value: lostCount },
    { label: 'Found Items', value: foundCount },
    { label: 'Pending Claims', value: pendingClaims },
    { label: 'Approved Claims', value: approvedClaims },
    { label: 'Returned Items', value: returnedItems },
    { label: 'Unclaimed Items', value: unclaimedItems },
    { label: 'Expired Reports', value: expiredReports },
    { label: 'Suspicious Reports', value: suspiciousReports },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Admin Overview</h1>
        <p className="mt-1 text-sm text-text-muted">
          All counts and charts are calculated from the same {items.length} item records.
        </p>
      </div>

      {/* 9 Stat Cards */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="portal-card-hover">
            <CardContent className="p-5">
              <p className="text-xs font-medium text-text-muted">{s.label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-text-main tabular-nums">
                {s.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 3 Semantic SVG Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Lost vs Found</CardTitle>
            <CardDescription>Current ratio across {items.length} total items.</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutSplitChart lostCount={lostCount} foundCount={foundCount} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Reports</CardTitle>
            <CardDescription>Lost and found counts grouped by incident month.</CardDescription>
          </CardHeader>
          <CardContent>
            <PairedBarChart data={monthlySeries} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Categories</CardTitle>
          <CardDescription>Breakdown across all {items.length} reported items.</CardDescription>
        </CardHeader>
        <CardContent>
          <HorizontalBarList data={topCategories} />
        </CardContent>
      </Card>
    </div>
  );
}
