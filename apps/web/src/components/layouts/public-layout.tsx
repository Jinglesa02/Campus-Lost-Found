'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Browse Items', href: '/browse' },
  { label: 'About', href: '/about' },
];

export function PublicLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo />

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'bg-accent-soft text-primary'
                      : 'text-text-muted hover:bg-surface-subtle hover:text-text-main',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex rounded-[var(--radius-sm)] p-2 text-text-main hover:bg-surface-subtle lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-surface px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium text-text-main hover:bg-surface-subtle"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Login
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <BrandLogo />
              <p className="text-xs text-text-muted leading-relaxed">
                A trusted campus hub connecting students and staff to reunite lost belongings
                safely.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-text-main">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-text-muted">
                <li>
                  <Link href="/browse/lost" className="hover:text-text-main">
                    Lost Items
                  </Link>
                </li>
                <li>
                  <Link href="/browse/found" className="hover:text-text-main">
                    Found Items
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-text-main">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-text-main">
                    About
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-text-main">
                Portals
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-text-muted">
                <li>
                  <Link href="/dashboard" className="hover:text-text-main">
                    Student Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/staff/dashboard" className="hover:text-text-main">
                    Staff Operations
                  </Link>
                </li>
                <li>
                  <Link href="/admin/dashboard" className="hover:text-text-main">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-text-main">
                Campus Desk
              </h3>
              <p className="mt-3 text-sm text-text-muted leading-relaxed">
                Student Union, Room 102
                <br />
                Mon–Fri, 9:00 AM – 5:30 PM
                <br />
                lostandfound@campus.edu
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-border pt-6 flex flex-col gap-2 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Campus Lost &amp; Found. Placeholder campus contact details.</p>
            <p>Privacy-first verification · Hidden details never shown publicly</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
