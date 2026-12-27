import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, ...props }, ref) => {
    return (
      <label
        htmlFor={id}
        className={cn('flex items-start gap-2.5 text-sm text-text-main cursor-pointer', className)}
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-accent focus-visible:outline-2 focus-visible:outline-accent"
          {...props}
        />
        <span>
          <span className="font-medium leading-5">{label}</span>
          {description && (
            <span className="block text-xs text-text-muted mt-0.5">{description}</span>
          )}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';
