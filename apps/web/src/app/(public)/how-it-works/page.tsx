import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardCheck, FilePlus2, Handshake, ShieldCheck, Sparkles } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Step-by-step workflow from reporting a lost or found item to private verification and recorded handover.',
};

const STEPS = [
  {
    icon: FilePlus2,
    title: '1. Submit a clear report',
    body: 'Choose Lost or Found, add category, campus location hierarchy, date, and optional photo. Found reports also include private identifying details sealed away from public view.',
  },
  {
    icon: Sparkles,
    title: '2. Automatic smart matching',
    body: 'Our rule-based engine compares category (35%), name (25%), location (20%), date proximity (10%), and description keywords (10%) to highlight likely pairs.',
  },
  {
    icon: ShieldCheck,
    title: '3. Private ownership verification',
    body: 'Claimants describe hidden marks, stickers, engravings, or contents. Authorized staff review those answers side-by-side with the sealed details.',
  },
  {
    icon: ClipboardCheck,
    title: '4. Deposit & readiness confirmation',
    body: 'High-value found items (ID cards, wallets, phones, keys) are physically logged at the campus desk so nothing goes missing before pickup.',
  },
  {
    icon: Handshake,
    title: '5. Recorded handover & receipt',
    body: 'Staff verify your campus photo ID, complete the handover in one transaction, and issue a printable digital receipt containing zero private details.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-14 sm:px-6">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">How It Works</p>
        <h1 className="text-3xl font-semibold tracking-tight text-text-main">
          A trustworthy workflow built to stop false claims
        </h1>
        <p className="text-base text-text-muted leading-relaxed">
          From posting an item to receiving your handover receipt, every step is designed for speed,
          privacy, and accountability.
        </p>
      </div>

      <div className="space-y-4">
        {STEPS.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.title}>
              <CardContent className="flex gap-4 p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-text-main">{s.title}</h2>
                  <p className="mt-1.5 text-sm text-text-muted leading-relaxed">{s.body}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/report/lost">
          <Button variant="primary">Report a Lost Item</Button>
        </Link>
        <Link href="/browse">
          <Button variant="outline">Browse Active Listings</Button>
        </Link>
      </div>
    </div>
  );
}
