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
  Menu,
  PackagePlus,
  Search,
  Settings,
  User,
  LogOut,
} from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { Avatar, Drawer, DropdownMenu } from '@/components/ui';
import { useDevStore } from '@/dev/dev-store';
import type { PageSession } from '@/lib/server/page-auth';
import { cn } from '@/lib/cn';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Report Lost', href: '/report/lost', icon: FilePlus2 },
  { label: 'Report Found', href: '/report/found', icon: PackagePlus },
  { label: 'Browse', href: '/browse', icon: Search },
  { label: 'My Reports', href: '/my-reports', icon: FileText },
  { label: 'My Claims', href: '/my-claims', icon: ClipboardCheck },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Profile', href: '/profile', icon: User },
  { label: 'Settings', href: '/settings', icon: Settings },
];

const MOBILE_NAV = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Browse', href: '/browse', icon: Search },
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

  const renderLinks = (onClick?: () => void) => (
    <nav aria-label="Student sidebar" className="space-y-1">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={cn(
              'flex items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-accent-soft text-text-main'
                : 'text-text-muted hover:bg-surface-subtle hover:text-text-main',
            )}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={cn('h-4.5 w-4.5 shrink-0', active ? 'text-accent' : 'text-secondary')}
                aria-hidden="true"
              />
              {item.label}
            </span>
            {item.href === '/notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white leading-none">
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[272px] shrink-0 overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-border px-4">
          <div className="min-w-0">
            <BrandLogo href="/dashboard" className="text-[15px]" />
            <p className="pl-[42px] -mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              Student Portal
            </p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{renderLinks()}</div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation drawer"
              className="rounded-[var(--radius-sm)] p-2 text-text-main hover:bg-surface-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo href="/dashboard" compact />
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <p className="text-sm font-medium text-text-muted">Student Portal</p>
              <DemoModeBanner forceVisible={session.isDemo} />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative rounded-[var(--radius-md)] p-2 text-secondary hover:bg-surface-subtle hover:text-text-main transition-colors"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white leading-none">
                  {unreadCount}
                </span>
              )}
            </Link>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full p-0.5 hover:bg-surface-subtle cursor-pointer"
                >
                  <Avatar name={session.fullName} size="sm" />
                  <span className="hidden text-sm font-medium text-text-main sm:inline pr-2">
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

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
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
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-surface/95 backdrop-blur-sm md:hidden"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium',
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
