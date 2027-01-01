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
    {
      label: 'Active Lost Reports',
      value: activeLost,
      icon: FileText,
      iconWrap: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Active Found Reports',
      value: activeFound,
      icon: PackagePlus,
      iconWrap: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Potential Matches',
      value: matches.length,
      icon: Sparkles,
      iconWrap: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Pending Claims',
      value: pendingClaims,
      icon: ClipboardCheck,
      iconWrap: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Returned Items',
      value: returnedCount,
      icon: CheckCircle2,
      iconWrap: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
  ];

  const quickActions = [
    {
      label: 'Report Lost Item',
      desc: 'Log something you misplaced',
      href: '/report/lost',
      icon: FilePlus2,
      iconWrap: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Report Found Item',
      desc: 'Help return an item safely',
      href: '/report/found',
      icon: PackagePlus,
      iconWrap: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    },
    {
      label: 'Browse Lost Items',
      desc: 'See what others are missing',
      href: '/dashboard/browse/lost',
      icon: Search,
      iconWrap: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Browse Found Items',
      desc: 'Check items turned in today',
      href: '/dashboard/browse/found',
      icon: Search,
      iconWrap: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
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
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-primary via-[#292663] to-[#115e59] p-6 text-white shadow-md sm:p-7">
        <div
          aria-hidden="true"
          className="auth-subtle-grid pointer-events-none absolute inset-0 opacity-40"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Campus Recovery Overview
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            <p className="max-w-xl text-sm text-indigo-100/85 leading-relaxed">
              Track your active reports, review new matches, and follow claim verification updates in
              one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/report/lost">
              <Button variant="accent" size="md" className="shadow-sm">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                Report Lost
              </Button>
            </Link>
            <Link href="/dashboard/browse">
              <Button
                variant="outline"
                size="md"
                className="border-white/25 bg-white/12 text-white hover:bg-white/20 hover:border-white/40"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse Items
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 5 Stat Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="portal-card-hover min-w-0">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-text-muted leading-snug">
                    {stat.label}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.iconWrap}`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="text-2xl font-bold tracking-tight text-text-main tabular-nums">
                  {stat.value}
                </p>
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
              className="portal-card-hover group flex items-center gap-3.5 rounded-2xl border border-border/90 bg-surface p-4 shadow-xs"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${qa.iconWrap}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text-main group-hover:text-accent transition-colors">
                  {qa.label}
                </p>
                <p className="mt-0.5 text-xs text-text-muted">{qa.desc}</p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-text-secondary transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:text-accent"
                aria-hidden="true"
              />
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
            <Link
              href="/dashboard/browse/found"
              className="text-xs font-semibold text-accent hover:underline shrink-0"
            >
              Browse all →
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {matches.map((match) => {
              const found = items.find((i) => i.id === match.foundItemId);
              if (!found) return null;
              const thumb = found.images[0]?.publicUrl;
              return (
                <div
                  key={match.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/80 bg-surface-subtle/35 p-3.5 transition-colors hover:border-border-strong hover:bg-surface-subtle/70 sm:flex-row sm:items-center"
                >
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-surface">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt={found.name} className="h-full w-full object-cover" />
                    ) : (
                      <ItemPlaceholder
                        categorySlug={found.categoryName.toLowerCase().replace(/\s+/g, '-')}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-semibold text-text-main truncate">{found.name}</p>
                    <p className="text-xs text-text-muted truncate">{found.locationName}</p>
                    <MatchBadge score={match.score} matchClass={match.matchClass} />
                  </div>
                  <Link href={`/dashboard/items/${found.id}`}>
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
        <Card className="min-w-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Reports</CardTitle>
            <Link href="/my-reports" className="text-xs font-semibold text-accent hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {myItems.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={`/my-reports/${item.id}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/80 p-3 transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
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
        <Card className="min-w-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Notifications</CardTitle>
            <Link
              href="/notifications"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Open centre
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {notifications.slice(0, 3).map((notif) => (
              <Link
                key={notif.id}
                href={notif.actionUrl ?? '/notifications'}
                className="flex items-start gap-2.5 rounded-xl border border-border/80 p-3 transition-colors hover:border-border-strong hover:bg-surface-subtle/60"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-subtle">
                  <Bell
                    className={`h-3.5 w-3.5 ${notif.readAt ? 'text-secondary' : 'text-accent'}`}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium text-text-main truncate">{notif.title}</p>
                    {!notif.readAt && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-label="Unread" />
                    )}
                  </div>
                  <p className="text-xs text-text-muted line-clamp-2">{notif.body}</p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Compact Summary */}
        <Card className="min-w-0">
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
