'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ClipboardCheck,
  FilePlus2,
  FileText,
  Home,
  LogOut,
  Menu,
  PackagePlus,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { Avatar, Drawer, DropdownMenu } from '@/components/ui';
import { useDevStore } from '@/dev/dev-store';
import type { PageSession } from '@/lib/server/page-auth';
import { cn } from '@/lib/cn';

const SIDEBAR_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: Home },
      { label: 'Browse Items', href: '/dashboard/browse', icon: Search },
    ],
  },
  {
    title: 'Reports & Claims',
    items: [
      { label: 'Report Lost', href: '/report/lost', icon: FilePlus2 },
      { label: 'Report Found', href: '/report/found', icon: PackagePlus },
      { label: 'My Reports', href: '/my-reports', icon: FileText },
      { label: 'My Claims', href: '/my-claims', icon: ClipboardCheck },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Notifications', href: '/notifications', icon: Bell },
      { label: 'Profile', href: '/profile', icon: User },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

const MOBILE_NAV = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Browse', href: '/dashboard/browse', icon: Search },
  { label: 'Report', href: '/report/lost', icon: FilePlus2 },
  { label: 'Claims', href: '/my-claims', icon: ClipboardCheck },
  { label: 'Profile', href: '/profile', icon: User },
];

export function StudentLayoutShell({
  children,
  session,
}: {
  children: ReactNode;
  session: PageSession;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount } = useDevStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSignOut = async () => {
    await fetch('/api/auth/demo-session', { method: 'DELETE' }).catch(() => null);
    router.push('/');
    router.refresh();
  };

  const isRouteActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLinks = (onClick?: () => void) => (
    <nav aria-label="Student sidebar" className="space-y-5">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClick}
                className={cn(
                  'group relative flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-[var(--duration-fast)]',
                  active
                    ? 'bg-accent-soft text-primary shadow-xs dark:text-text-main'
                    : 'text-text-muted hover:bg-surface-subtle hover:text-text-main',
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-accent"
                  />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4.5 w-4.5 shrink-0 transition-colors',
                      active
                        ? 'text-accent'
                        : 'text-text-secondary group-hover:text-text-main',
                    )}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                {item.href === '/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-white leading-none tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="portal-canvas flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[272px] shrink-0 overflow-hidden border-r border-border/80 bg-surface/92 backdrop-blur-md lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-border/80 px-4">
          <div className="min-w-0">
            <BrandLogo href="/dashboard" className="text-[15px]" />
            <p className="pl-[42px] -mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Student Portal
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-5">{renderLinks()}</div>

        <div className="border-t border-border/80 p-3.5">
          <div className="flex items-center gap-2.5 rounded-xl bg-surface-subtle/80 p-2.5">
            <Avatar name={session.fullName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-text-main truncate">{session.fullName}</p>
              <p className="text-[11px] text-text-muted truncate">{session.email}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-text-secondary hover:bg-surface hover:text-error cursor-pointer transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-surface/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation drawer"
              className="rounded-lg p-2 text-text-main hover:bg-surface-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" compact />
            </div>
            <div className="hidden items-center gap-2.5 sm:flex">
              <p className="text-sm font-medium text-text-muted">Student Portal</p>
              <DemoModeBanner forceVisible={session.isDemo} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative rounded-full p-2 text-secondary hover:bg-surface-subtle hover:text-text-main transition-colors"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white leading-none tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full border border-border/80 bg-surface py-1 pl-1 pr-3 hover:border-border-strong hover:bg-surface-subtle cursor-pointer transition-colors"
                >
                  <Avatar name={session.fullName} size="sm" />
                  <span className="hidden text-xs font-semibold text-text-main sm:inline">
                    {session.fullName.split(' ')[0]}
                  </span>
                </button>
              }
              header={
                <div>
                  <p className="text-sm font-semibold text-text-main">{session.fullName}</p>
                  <p className="text-xs text-text-muted truncate">{session.email}</p>
                </div>
              }
              items={[
                {
                  id: 'profile',
                  label: 'Profile',
                  icon: <User className="h-4 w-4" />,
                  onSelect: () => router.push('/profile'),
                },
                {
                  id: 'settings',
                  label: 'Settings',
                  icon: <Settings className="h-4 w-4" />,
                  onSelect: () => router.push('/settings'),
                },
                {
                  id: 'logout',
                  label: 'Sign Out',
                  icon: <LogOut className="h-4 w-4" />,
                  danger: true,
                  onSelect: handleSignOut,
                },
              ]}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 pb-24 sm:px-6 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Tablet / Mobile Drawer */}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Navigation" side="left">
        {renderLinks(() => setDrawerOpen(false))}
      </Drawer>

      {/* Mobile Bottom Nav (5 items) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border/80 bg-surface/95 backdrop-blur-md md:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                active ? 'text-accent' : 'text-text-muted',
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
