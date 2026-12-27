import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={hasError || undefined}
        className={cn(
          'flex h-10 w-full rounded-[var(--radius-md)] border bg-surface px-3.5 py-2 text-sm text-text-main placeholder:text-text-muted transition-colors duration-[var(--duration-fast)] focus:outline-none focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70',
          hasError ? 'border-error focus:border-error' : 'border-border hover:border-border-strong',
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
