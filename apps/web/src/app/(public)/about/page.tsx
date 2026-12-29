import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock, ShieldCheck, Users } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/site-config';
import { Button, Card, CardContent } from '@/components/ui';

export const metadata: Metadata = {
  title: 'About',
  description: `Learn why ${SITE_CONFIG.name} was built and how private verification protects campus belongings.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-14 sm:px-6">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">About</p>
        <h1 className="text-3xl font-semibold tracking-tight text-text-main">
          Why we built {SITE_CONFIG.name}
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          Lost belongings used to vanish in crowded messaging groups with no searchable record, no
          way to verify ownership safely, and no audit trail. This platform replaces guesswork with
          a clear, friendly system built for students, campus staff, and administrators.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6 space-y-2.5">
            <Lock className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-text-main">Privacy by architecture</h2>
            <p className="text-xs text-text-muted leading-relaxed">
              Private identifying details live in an isolated store inaccessible to public APIs,
              search indexes, or notifications.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2.5">
            <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-text-main">Accountable handovers</h2>
            <p className="text-xs text-text-muted leading-relaxed">
              Every approved claim requires institutional ID verification and records a permanent
              handover receipt.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2.5">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-text-main">Community-first design</h2>
            <p className="text-xs text-text-muted leading-relaxed">
              Accessible, fast, and simple enough that a first-time user can report an item without
              reading a manual.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-text-main">Need help with an item?</h2>
            <p className="mt-1 text-sm text-text-muted">
              Visit {SITE_CONFIG.contact.deskLocation} or email {SITE_CONFIG.contact.email}
              {SITE_CONFIG.contact.isPlaceholder ? ' (placeholder contact).' : '.'}
            </p>
          </div>
          <Link href="/browse">
            <Button variant="primary">Browse Items</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
