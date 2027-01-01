'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Archive,
  Bell,
  Box,
  ClipboardList,
  Flag,
  Handshake,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  LogOut,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { Avatar, Breadcrumbs, Drawer, DropdownMenu, Input } from '@/components/ui';
import { useDevStore } from '@/dev/dev-store';
import type { PageSession } from '@/lib/server/page-auth';
import { cn } from '@/lib/cn';

const STAFF_NAV = [
  { label: 'Dashboard', href: '/staff/dashboard', icon: LayoutDashboard },
  { label: 'Items Inventory', href: '/staff/items', icon: Package },
  { label: 'Physical Deposits', href: '/staff/deposits', icon: Box },
  { label: 'Claims Queue', href: '/staff/claims', icon: ClipboardList },
  { label: 'Handovers', href: '/staff/handovers', icon: Handshake },
  { label: 'Unclaimed Items', href: '/staff/unclaimed', icon: Archive },
  { label: 'Moderation Queue', href: '/staff/moderation', icon: Flag },
];

export function StaffLayoutShell({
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
  const [search, setSearch] = useState('');

  const handleSignOut = async () => {
    await fetch('/api/auth/demo-session', { method: 'DELETE' }).catch(() => null);
    router.push('/');
    router.refresh();
  };

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = [
    { label: 'Staff', href: '/staff/dashboard' },
    ...segments.slice(1).map((seg, i) => ({
      label: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      href: i < segments.length - 2 ? `/${segments.slice(0, i + 2).join('/')}` : undefined,
    })),
  ];

  const renderNav = (onClick?: () => void) => (
    <nav aria-label="Staff navigation" className="space-y-1">
      {STAFF_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-[var(--duration-fast)]',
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
            <Icon
              className={cn(
                'h-4.5 w-4.5 transition-colors',
                active ? 'text-accent' : 'text-text-secondary group-hover:text-text-main',
              )}
              aria-hidden="true"
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="portal-canvas flex min-h-screen">
      <aside className="hidden w-[272px] shrink-0 overflow-hidden border-r border-border/80 bg-surface/92 backdrop-blur-md lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-border px-4">
          <div className="min-w-0">
            <BrandLogo href="/staff/dashboard" className="text-[15px]" />
            <p className="pl-[42px] -mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Staff Operations
            </p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{renderNav()}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-surface/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open staff menu"
              className="rounded-[var(--radius-sm)] p-2 text-text-main hover:bg-surface-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden flex-1 sm:block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && search.trim()) {
                    router.push('/staff/items');
                  }
                }}
                placeholder="Search items, claims, IDs..."
                aria-label="Global staff search"
                className="h-9 pl-9 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <DemoModeBanner forceVisible={session.isDemo} className="hidden sm:inline-flex" />
            <ThemeToggle />
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative rounded-[var(--radius-md)] p-2 text-secondary hover:bg-surface-subtle"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-error" />
              )}
            </Link>
            <DropdownMenu
              trigger={
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full p-0.5 hover:bg-surface-subtle cursor-pointer"
                >
                  <Avatar name={session.fullName} size="sm" />
                  <span className="hidden text-sm font-medium text-text-main sm:inline pr-2">
                    {session.fullName}
                  </span>
                </button>
              }
              items={[
                {
                  id: 'student',
                  label: 'Public Site',
                  icon: <User className="h-4 w-4" />,
                  onSelect: () => router.push('/'),
                },
                {
                  id: 'exit',
                  label: 'Sign Out',
                  icon: <LogOut className="h-4 w-4" />,
                  danger: true,
                  onSelect: handleSignOut,
                },
              ]}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-5">
          <Breadcrumbs items={breadcrumbs} />
          {children}
        </main>
      </div>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Staff Menu" side="left">
        {renderNav(() => setDrawerOpen(false))}
      </Drawer>
    </div>
  );
}
