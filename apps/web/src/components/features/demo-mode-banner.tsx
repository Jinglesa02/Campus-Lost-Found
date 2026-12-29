'use client';

import { FlaskConical } from 'lucide-react';
import { isDemoModeEnabled } from '@/lib/demo-mode';

export function DemoModeBanner({ forceVisible = false }: { forceVisible?: boolean }) {
  if (!forceVisible && !isDemoModeEnabled()) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-warning/40 bg-warning-surface px-4 py-1.5 text-center text-xs font-medium text-warning-text"
    >
      <span className="inline-flex items-center justify-center gap-1.5">
        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
        Demo data — isolated preview environment (not connected to a live database).
      </span>
    </div>
  );
}
