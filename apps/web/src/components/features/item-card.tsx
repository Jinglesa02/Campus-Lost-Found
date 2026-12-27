import Link from 'next/link';
import { Calendar, MapPin, Tag, ArrowUpRight } from 'lucide-react';
import type { PublicItemDTO } from '@campus/types';
import { ItemPlaceholder } from '@/components/illustrations/item-placeholder';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/cn';

function slugifyCategory(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}

export function ItemCard({
  item,
  href,
  className,
}: {
  item: PublicItemDTO;
  href?: string;
  className?: string;
}) {
  const target = href ?? `/items/${item.id}`;
  const coverImage = item.images[0]?.publicUrl;

  return (
    <Link
      href={target}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-xs transition-all duration-[var(--duration-base)] ease-[var(--easing-standard)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md',
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-subtle">
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-[var(--duration-base)] group-hover:scale-[1.03]"
          />
        ) : (
          <ItemPlaceholder categorySlug={slugifyCategory(item.categoryName)} />
        )}
        <div className="absolute left-3 top-3">
          <StatusBadge status={item.status} className="shadow-xs" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-text-main leading-snug line-clamp-1 group-hover:text-accent transition-colors">
            {item.name}
          </h3>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-text-secondary transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            aria-hidden="true"
          />
        </div>

        <div className="mt-2.5 space-y-1.5 text-xs text-text-muted">
          <p className="flex items-center gap-1.5 truncate">
            <Tag className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
            <span className="truncate">{item.categoryName}</span>
          </p>
          <p className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
            <span className="truncate">{item.locationName}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
            <span>{item.incidentDate}</span>
          </p>
        </div>

        <div className="mt-auto pt-3.5 border-t border-border/70 flex items-center justify-between text-xs font-medium">
          <span className="uppercase tracking-wide text-[11px] text-text-muted">
            {item.type === 'found' ? 'Found Report' : 'Lost Report'}
          </span>
          <span className="text-accent group-hover:underline">View details</span>
        </div>
      </div>
    </Link>
  );
}
