import type { ReactNode } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface TimelineEntry {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  completed?: boolean;
  active?: boolean;
  icon?: ReactNode;
}

export function ActivityTimeline({
  entries,
  className,
}: {
  entries: readonly TimelineEntry[];
  className?: string;
}) {
  return (
    <ol className={cn('relative space-y-5', className)}>
      {entries.map((entry, idx) => {
        const isLast = idx === entries.length - 1;
        return (
          <li key={entry.id} className="relative flex gap-3.5">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[13px] top-7 h-[calc(100%+4px)] w-0.5',
                  entry.completed ? 'bg-accent/50' : 'bg-border',
                )}
              />
            )}
            <div
              className={cn(
                'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs',
                entry.completed
                  ? 'border-success/40 bg-success-surface text-success'
                  : entry.active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface text-text-secondary',
              )}
            >
              {entry.icon ??
                (entry.completed ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ))}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-text-main">{entry.title}</p>
                <span className="text-xs text-text-muted">{entry.timestamp}</span>
              </div>
              {entry.description && (
                <p className="mt-1 text-xs text-text-muted leading-relaxed">{entry.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
