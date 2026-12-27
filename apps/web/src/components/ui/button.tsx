import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Spinner } from './spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover shadow-xs disabled:opacity-60 border border-transparent',
  secondary:
    'bg-secondary text-white hover:bg-primary shadow-xs disabled:opacity-60 border border-transparent',
  accent:
    'bg-accent text-white hover:bg-accent-hover shadow-xs disabled:opacity-60 border border-transparent',
  outline:
    'bg-surface text-text-main border border-border hover:border-border-strong hover:bg-surface-subtle disabled:opacity-60',
  ghost:
    'bg-transparent text-text-main hover:bg-surface-subtle border border-transparent disabled:opacity-60',
  danger:
    'bg-error text-white hover:opacity-90 shadow-xs disabled:opacity-60 border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm rounded-full gap-1.5',
  md: 'h-10 px-5 text-sm rounded-full gap-2',
  lg: 'h-11 px-7 text-base rounded-full gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      type = 'button',
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-colors duration-[var(--duration-fast)] ease-[var(--easing-standard)] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading && <Spinner size="sm" className="text-current" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
