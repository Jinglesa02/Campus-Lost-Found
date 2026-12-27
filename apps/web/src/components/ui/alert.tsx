import type { HTMLAttributes, ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

const toneConfig: Record<AlertTone, { wrapper: string; icon: ReactNode }> = {
  info: {
    wrapper: 'bg-accent-soft border-accent/25 text-primary',
    icon: <Info className="h-4.5 w-4.5 shrink-0 text-accent" aria-hidden="true" />,
  },
  success: {
    wrapper: 'bg-success-surface border-success/25 text-success-text',
    icon: <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-success" aria-hidden="true" />,
  },
  warning: {
    wrapper: 'bg-warning-surface border-warning/35 text-warning-text',
    icon: <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-warning" aria-hidden="true" />,
  },
  error: {
    wrapper: 'bg-error-surface border-error/30 text-error-text',
    icon: <AlertCircle className="h-4.5 w-4.5 shrink-0 text-error" aria-hidden="true" />,
  },
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: AlertTone;
  title?: string;
}

export function Alert({ tone = 'info', title, className, children, ...props }: AlertProps) {
  const cfg = toneConfig[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm leading-relaxed',
        cfg.wrapper,
        className,
      )}
      {...props}
    >
      <div className="mt-0.5">{cfg.icon}</div>
      <div className="min-w-0">
        {title && <p className="font-semibold leading-5">{title}</p>}
        <div className={cn(title && 'mt-0.5')}>{children}</div>
      </div>
    </div>
  );
}
