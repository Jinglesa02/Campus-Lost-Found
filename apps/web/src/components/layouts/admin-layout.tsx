'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Building2,
  FolderKanban,
  LayoutDashboard,
  Menu,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Users,
  LogOut,
  Globe,
} from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { Avatar, Breadcrumbs, Drawer, DropdownMenu, Input } from '@/components/ui';
import type { PageSession } from '@/lib/server/page-auth';
import { cn } from '@/lib/cn';

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Staff & Roles', href: '/admin/staff', icon: ShieldCheck },
  { label: 'Departments', href: '/admin/departments', icon: Building2 },
  { label: 'Categories', href: '/admin/categories', icon: FolderKanban },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminLayoutShell({
  children,
  session,
}: {
  children: ReactNode;
  session: PageSession;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleSignOut = async () => {
    await fetch('/api/auth/demo-session', { method: 'DELETE' }).catch(() => null);
    router.push('/');
    router.refresh();
  };

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = [
    { label: 'Admin', href: '/admin/dashboard' },
    ...segments.slice(1).map((seg, i) => ({
      label: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      href: i < segments.length - 2 ? `/${segments.slice(0, i + 2).join('/')}` : undefined,
    })),
  ];

  const renderNav = (onClick?: () => void) => (
    <nav aria-label="Admin navigation" className="space-y-1">
      {ADMIN_NAV.map((item) => {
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
            <BrandLogo href="/admin/dashboard" className="text-[15px]" />
            <p className="pl-[42px] -mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Admin Console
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
              aria-label="Open admin menu"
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
                    router.push('/admin/users');
                  }
                }}
                placeholder="Search users, logs, settings..."
                aria-label="Global admin search"
                className="h-9 pl-9 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <DemoModeBanner forceVisible={session.isDemo} className="hidden sm:inline-flex" />
            <ThemeToggle />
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
                  id: 'site',
                  label: 'Public Landing',
                  icon: <Globe className="h-4 w-4" />,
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

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Admin Console"
        side="left"
      >
        {renderNav(() => setDrawerOpen(false))}
      </Drawer>
    </div>
  );
}
