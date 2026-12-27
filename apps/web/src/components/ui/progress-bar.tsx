import { cn } from '@/lib/cn';

export function ProgressBar({
  value,
  max = 100,
  tone = 'accent',
  label,
  className,
}: {
  value: number;
  max?: number;
  tone?: 'accent' | 'success' | 'warning' | 'error' | 'primary';
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  const barColor =
    tone === 'success'
      ? 'bg-success'
      : tone === 'warning'
        ? 'bg-warning'
        : tone === 'error'
          ? 'bg-error'
          : tone === 'primary'
            ? 'bg-primary'
            : 'bg-accent';

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-subtle', className)}
    >
      <div
        className={cn(
          'h-full rounded-full transition-all duration-[var(--duration-base)]',
          barColor,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
