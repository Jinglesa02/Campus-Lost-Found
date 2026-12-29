'use client';

import { isDemoModeEnabled } from '@/lib/demo-mode';
import { cn } from '@/lib/cn';

/**
 * Compact, subtle indicator shown when isolated demo data is active.
 */
export function DemoModeBanner({
  forceVisible = false,
  className,
}: {
  forceVisible?: boolean;
  className?: string;
}) {
  if (!forceVisible && !isDemoModeEnabled()) {
    return null;
  }

  return (
    <span
      role="status"
      aria-live="polite"
      title="Showing sample demo data (not connected to a live database)."
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-text-muted whitespace-nowrap',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-hidden="true" />
      Demo data
    </span>
  );
}
