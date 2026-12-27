'use client';

import { DEV_ADMIN_MONTHLY_SERIES, DEV_TOP_CATEGORIES } from '@/dev/seed-data';
import {
  DonutSplitChart,
  HorizontalBarList,
  PairedBarChart,
} from '@/components/features/simple-charts';
import { useDevStore } from '@/dev/dev-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default function AdminAnalyticsPage() {
  const { items } = useDevStore();
  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Analytics</h1>
        <p className="mt-1 text-sm text-text-muted">
          Preview charts powered by development seed data. Real SQL views land in Phase 5.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Reporting Volume</CardTitle>
            <CardDescription>Lost vs found items reported by month.</CardDescription>
          </CardHeader>
          <CardContent>
            <PairedBarChart data={DEV_ADMIN_MONTHLY_SERIES} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Report Split</CardTitle>
            <CardDescription>Ratio of lost and found entries.</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutSplitChart lostCount={lostCount} foundCount={foundCount} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most Common Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <HorizontalBarList data={DEV_TOP_CATEGORIES} />
        </CardContent>
      </Card>
    </div>
  );
}
