import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError || undefined}
        className={cn(
          'flex min-h-[96px] w-full rounded-[var(--radius-md)] border bg-surface px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-muted transition-colors duration-[var(--duration-fast)] focus:outline-none focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70',
          hasError ? 'border-error focus:border-error' : 'border-border hover:border-border-strong',
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = 'Textarea';
