import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'primary';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-subtle text-text-muted border-border',
  primary: 'bg-primary text-white border-transparent',
  accent: 'bg-accent-soft text-text-main border-accent/25',
  success: 'bg-success-surface text-success-text border-success/25',
  warning: 'bg-warning-surface text-warning-text border-warning/35',
  error: 'bg-error-surface text-error-text border-error/30',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
