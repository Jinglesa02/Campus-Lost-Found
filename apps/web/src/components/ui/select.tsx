import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError = false, children, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          aria-invalid={hasError || undefined}
          className={cn(
            'flex h-10 w-full appearance-none rounded-[var(--radius-md)] border bg-surface pl-3.5 pr-9 py-2 text-sm text-text-main transition-colors duration-[var(--duration-fast)] focus:outline-none focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70',
            hasError
              ? 'border-error focus:border-error'
              : 'border-border hover:border-border-strong',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
          aria-hidden="true"
        />
      </div>
    );
  },
);

Select.displayName = 'Select';
