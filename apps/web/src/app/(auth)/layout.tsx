import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { AuthIllustration } from '@/components/illustrations/auth-illustration';
import { SITE_CONFIG } from '@/lib/site-config';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex-1 lg:grid lg:grid-cols-2">
      {/* Friendly visual panel on desktop */}
      <aside className="hidden flex-col justify-between bg-primary p-10 text-white lg:flex">
        <Link href="/" className="inline-flex items-center gap-2.5 text-white font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-surface/15 text-accent font-bold">
            CF
          </span>
          <span className="text-base tracking-tight">{SITE_CONFIG.name}</span>
        </Link>

        <div className="my-auto flex flex-col items-center text-center space-y-6">
          <AuthIllustration className="w-full max-w-sm" />
          <div className="max-w-sm space-y-2">
            <h2 className="text-xl font-semibold tracking-tight">Verified campus community</h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Sign in with your college email to report items, receive automatic matches, and track
              secure staff-verified handovers.
            </p>
          </div>
        </div>

        <p className="text-xs text-white/60">
          Private identifying details are never shared publicly.
        </p>
      </aside>

      {/* Form column */}
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden">
          <BrandLogo />
        </div>
        <div className="w-full max-w-md">{children}</div>
        <div className="mt-6">
          <DemoModeBanner />
        </div>
      </div>
      </div>
    </div>
  );
}
