import { CheckCircle2, Layers } from 'lucide-react';
import { ITEM_STATUSES } from '@campus/types';
import { designTokens } from '@campus/ui';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusBadge,
} from '@/components/ui';

const SWATCHES = [
  { name: 'Primary', hex: designTokens.colors.primary, className: 'bg-primary' },
  { name: 'Secondary', hex: designTokens.colors.secondary, className: 'bg-secondary' },
  { name: 'Accent', hex: designTokens.colors.accent, className: 'bg-accent' },
  { name: 'Success', hex: designTokens.colors.success, className: 'bg-success' },
  { name: 'Warning', hex: designTokens.colors.warning, className: 'bg-warning' },
  { name: 'Error', hex: designTokens.colors.error, className: 'bg-error' },
];

export default function DevSystemPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-accent">
            <Layers className="h-4 w-4" aria-hidden="true" />
            Dev Design System
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-text-main">Semantic Tokens Reference</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success-text">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Phase 2 Active
        </span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Color Swatches</CardTitle>
          <CardDescription>All components reference semantic CSS variables only.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {SWATCHES.map((s) => (
            <div
              key={s.name}
              className="overflow-hidden rounded-[var(--radius-md)] border border-border"
            >
              <div className={`h-14 ${s.className}`} />
              <div className="p-2 text-xs">
                <p className="font-semibold text-text-main">{s.name}</p>
                <p className="text-text-muted">{s.hex}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Item Status Badges</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {ITEM_STATUSES.map((st) => (
            <StatusBadge key={st} status={st} />
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
