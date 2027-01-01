import type { ReactNode } from 'react';
import Link from 'next/link';
import { CheckCircle2, Compass, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/features/brand-logo';
import { DemoModeBanner } from '@/components/features/demo-mode-banner';
import { ThemeToggle } from '@/components/features/theme-toggle';
import { AuthIllustration } from '@/components/illustrations/auth-illustration';
import { SITE_CONFIG } from '@/lib/site-config';

const AUTH_HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Verified college & university email access' },
  { icon: Lock, label: 'Private identifying details stay sealed to staff' },
  { icon: CheckCircle2, label: 'ID-verified handovers with digital receipts' },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-[1.02fr_1fr]">
      {/* Left Branded Visual Panel (Desktop) */}
      <aside className="auth-panel hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="auth-subtle-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              <Compass className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <span className="text-base tracking-tight">{SITE_CONFIG.name}</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center text-center space-y-7 py-8">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white/8 p-5 shadow-lg backdrop-blur-sm">
            <AuthIllustration className="w-full" />
          </div>

          <div className="max-w-md space-y-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Reuniting campus belongings safely
            </h2>
            <p className="text-sm text-indigo-100/85 leading-relaxed">
              Report lost or found items in one centralized hub, receive smart match alerts, and
              verify ownership through authorized campus staff.
            </p>
          </div>

          <ul className="w-full max-w-sm space-y-2.5 text-left text-xs font-medium text-indigo-50/90">
            {AUTH_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/8 px-3.5 py-2.5 backdrop-blur-xs"
                >
                  <Icon className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-indigo-100/65">
          © 2026 {SITE_CONFIG.name} · Privacy-first campus verification
        </p>
      </aside>

      {/* Right Form Stage (All viewports — rich subtle ambient gradient & dot grid) */}
      <div className="auth-stage flex min-h-screen flex-col">
        <div
          aria-hidden="true"
          className="hero-dot-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_85%)]"
        />

        <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <Link
            href="/"
            className="hidden text-xs font-medium text-text-muted hover:text-text-main lg:inline-flex items-center gap-1"
          >
            ← Back to Home
          </Link>
          <ThemeToggle />
        </header>

        <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
          <div className="mt-6">
            <DemoModeBanner />
          </div>
        </main>
      </div>
    </div>
  );
}
