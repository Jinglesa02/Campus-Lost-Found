'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  FileText,
  PackagePlus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import { MatchBadge } from '@/components/features/match-badge';
import { ActivityTimeline } from '@/components/features/activity-timeline';
import { HorizontalBarList } from '@/components/features/simple-charts';
import { ItemPlaceholder } from '@/components/illustrations/item-placeholder';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusBadge,
} from '@/components/ui';

export default function StudentDashboardPage() {
  const { currentUser, items, matches, claims, notifications } = useDevStore();
  const firstName = currentUser.fullName.split(' ')[0] ?? 'Student';

  const myItems = items.filter((i) => i.isOwner);
  const activeLost = myItems.filter((i) => i.type === 'lost' && i.status === 'lost').length;
  const activeFound = myItems.filter((i) => i.type === 'found' && i.status !== 'returned').length;
  const pendingClaims = claims.filter(
    (c) => c.claimantId === currentUser.id && ['pending', 'more_info_requested'].includes(c.status),
  ).length;
  const returnedCount = myItems.filter((i) => i.status === 'returned').length;

  const stats = [
    { label: 'Active Lost Reports', value: activeLost, icon: FileText, tone: 'text-error' },
    { label: 'Active Found Reports', value: activeFound, icon: PackagePlus, tone: 'text-accent' },
    { label: 'Potential Matches', value: matches.length, icon: Sparkles, tone: 'text-warning' },
    { label: 'Pending Claims', value: pendingClaims, icon: ClipboardCheck, tone: 'text-secondary' },
    { label: 'Returned Items', value: returnedCount, icon: CheckCircle2, tone: 'text-success' },
  ];

  const quickActions = [
    {
      label: 'Report Lost Item',
      desc: 'Log something you misplaced',
      href: '/report/lost',
      icon: FilePlus2,
    },
    {
      label: 'Report Found Item',
      desc: 'Help return an item safely',
      href: '/report/found',
      icon: PackagePlus,
    },
    {
      label: 'Browse Lost Items',
      desc: 'See what others are missing',
      href: '/browse/lost',
      icon: Search,
    },
    {
      label: 'Browse Found Items',
      desc: 'Check items turned in today',
      href: '/browse/found',
      icon: Search,
    },
  ];

  const recentActivity = [
    {
      id: 'act-1',
      title: 'High match detected (91%)',
      description: 'Matte Black Wireless Headphones in Central Library.',
      timestamp: '2 days ago',
      completed: true,
    },
    {
      id: 'act-2',
      title: 'Claim ready for collection',
      description: 'Organic Chemistry Notebook approved by staff.',
      timestamp: '2 days ago',
      active: true,
    },
    {
      id: 'act-3',
      title: 'Report submitted',
      description: 'Wireless Noise-Cancelling Headphones (LF-2026-102).',
      timestamp: '2 days ago',
      completed: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Track your reports, review new potential matches, and follow claim updates in one place.
        </p>
      </div>

      {/* 5 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-text-muted">{stat.label}</span>
                  <Icon className={`h-4 w-4 ${stat.tone}`} aria-hidden="true" />
                </div>
                <p className="text-2xl font-semibold text-text-main">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 4 Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((qa) => {
          const Icon = qa.icon;
          return (
            <Link
              key={qa.href}
              href={qa.href}
              className="group flex items-start gap-3.5 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent-soft text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-main group-hover:text-accent">
                  {qa.label}
                </p>
                <p className="mt-0.5 text-xs text-text-muted">{qa.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Potential Matches */}
        <Card className="min-w-0">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Potential Matches</CardTitle>
              <CardDescription>Automatically scored from your active reports.</CardDescription>
            </div>
            <Link href="/browse/found" className="text-xs font-medium text-accent hover:underline">
              Browse all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {matches.map((match) => {
              const found = items.find((i) => i.id === match.foundItemId);
              if (!found) return null;
              return (
                <div
                  key={match.id}
                  className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border">
                    <ItemPlaceholder
                      categorySlug={found.categoryName.toLowerCase().replace(/\s+/g, '-')}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-semibold text-text-main truncate">{found.name}</p>
                    <p className="text-xs text-text-muted truncate">{found.locationName}</p>
                    <MatchBadge score={match.score} matchClass={match.matchClass} />
                  </div>
                  <Link href={`/items/${found.id}`}>
                    <Button variant="outline" size="sm">
                      View
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest milestones across reports and claims.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline entries={recentActivity} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Reports */}
        <Card className="min-w-0 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Reports</CardTitle>
            <Link href="/my-reports" className="text-xs font-medium text-accent hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {myItems.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={`/my-reports/${item.id}`}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border p-3 hover:bg-surface-subtle/60"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-main truncate">{item.name}</p>
                  <p className="text-xs text-text-muted">{item.incidentDate}</p>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Latest Notifications */}
        <Card className="min-w-0 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Notifications</CardTitle>
            <Link href="/notifications" className="text-xs font-medium text-accent hover:underline">
              Open centre
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.slice(0, 3).map((notif) => (
              <Link
                key={notif.id}
                href={notif.actionUrl ?? '/notifications'}
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-border p-3 hover:bg-surface-subtle/60"
              >
                <Bell
                  className={`mt-0.5 h-4 w-4 shrink-0 ${notif.readAt ? 'text-secondary' : 'text-accent'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-main truncate">{notif.title}</p>
                  <p className="text-xs text-text-muted line-clamp-2">{notif.body}</p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Single compact summary visualization */}
        <Card className="min-w-0 lg:col-span-1">
          <CardHeader>
            <CardTitle>My Activity Summary</CardTitle>
            <CardDescription>Overview of your reports and claims.</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarList
              data={[
                { label: 'Lost Reports', count: myItems.filter((i) => i.type === 'lost').length },
                { label: 'Found Reports', count: myItems.filter((i) => i.type === 'found').length },
                { label: 'Active Claims', count: pendingClaims },
                { label: 'Returned', count: returnedCount },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
