'use client';

import { useMemo } from 'react';
import { computeItemAnalytics } from '@/lib/analytics';
import {
  DonutSplitChart,
  HorizontalBarList,
  PairedBarChart,
} from '@/components/features/simple-charts';
import { useDevStore } from '@/dev/dev-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default function AdminAnalyticsPage() {
  const { items } = useDevStore();
  const { monthlySeries, topCategories } = useMemo(() => computeItemAnalytics(items), [items]);
  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Analytics</h1>
        <p className="mt-1 text-sm text-text-muted">
          Computed live from the same {items.length} item records across the dashboard.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Reporting Volume</CardTitle>
            <CardDescription>Lost vs found items grouped by incident month.</CardDescription>
          </CardHeader>
          <CardContent>
            <PairedBarChart data={monthlySeries} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Report Split</CardTitle>
            <CardDescription>Ratio of lost and found entries ({items.length} total).</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutSplitChart lostCount={lostCount} foundCount={foundCount} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most Common Categories</CardTitle>
          <CardDescription>Counts sum to {items.length} reported items.</CardDescription>
        </CardHeader>
        <CardContent>
          <HorizontalBarList data={topCategories} />
        </CardContent>
      </Card>
    </div>
  );
}
