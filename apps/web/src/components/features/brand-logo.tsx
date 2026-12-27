import Link from 'next/link';
import { Compass } from 'lucide-react';
import { cn } from '@/lib/cn';

export function BrandLogo({
  href = '/',
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2.5 text-text-main font-semibold tracking-tight focus-visible:outline-accent',
        className,
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 via-violet-500 to-teal-500 text-white shadow-sm">
        <Compass className="h-4.5 w-4.5 text-white" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="text-base leading-none whitespace-nowrap">
          Campus <span className="text-accent">Found</span>
        </span>
      )}
    </Link>
  );
}
