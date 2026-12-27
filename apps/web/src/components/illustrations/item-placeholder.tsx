import { cn } from '@/lib/cn';

/**
 * Rich, filled miniature product illustrations for items without uploaded photos.
 * Zero plain outline icons — every category renders a cohesive studio-style mini illustration.
 */
function MiniBottleSvg() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
      <rect x="44" y="16" width="32" height="14" rx="5" fill="#1E293B" />
      <rect x="49" y="10" width="22" height="8" rx="4" fill="#475569" />
      <rect x="34" y="28" width="52" height="80" rx="16" fill="url(#bottleGrad)" />
      <rect x="34" y="56" width="52" height="24" fill="#FFFFFF" opacity="0.22" />
      <rect x="42" y="36" width="8" height="62" rx="4" fill="#FFFFFF" opacity="0.45" />
      <defs>
        <linearGradient id="bottleGrad" x1="34" y1="28" x2="86" y2="108" gradientUnits="userSpaceOnUse">
          <stop stopColor="#CBD5E1" />
          <stop offset="0.5" stopColor="#94A3B8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function MiniIdCardSvg() {
  return (
    <svg viewBox="0 0 140 100" className="h-20 w-28 drop-shadow-md" aria-hidden="true">
      <rect x="10" y="14" width="120" height="74" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="10" y="14" width="120" height="18" rx="8" fill="#4F46E5" />
      <rect x="20" y="40" width="30" height="36" rx="6" fill="#E0E7FF" />
      <circle cx="35" cy="52" r="7" fill="#4F46E5" />
      <path d="M24 72c0-6 5-9 11-9s11 3 11 9" fill="#4F46E5" />
      <rect x="60" y="44" width="56" height="7" rx="3.5" fill="#1E1B4B" opacity="0.85" />
      <rect x="60" y="57" width="42" height="6" rx="3" fill="#64748B" opacity="0.6" />
      <rect x="60" y="69" width="48" height="5" rx="2.5" fill="#CBD5E1" />
    </svg>
  );
}

function MiniBookSvg() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
      <rect x="24" y="18" width="72" height="86" rx="8" fill="#10B981" />
      <rect x="24" y="18" width="14" height="86" rx="4" fill="#047857" />
      <rect x="46" y="34" width="38" height="10" rx="4" fill="#FFFFFF" opacity="0.92" />
      <rect x="46" y="50" width="28" height="6" rx="3" fill="#D1FAE5" opacity="0.9" />
      <rect x="46" y="62" width="34" height="6" rx="3" fill="#D1FAE5" opacity="0.7" />
    </svg>
  );
}

function MiniWatchSvg() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
      <rect x="46" y="10" width="28" height="100" rx="6" fill="#334155" />
      <circle cx="60" cy="60" r="28" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="4" />
      <circle cx="60" cy="60" r="22" fill="#FFFFFF" />
      <path d="M60 44v16l10 7" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="60" cy="60" r="3" fill="#4F46E5" />
    </svg>
  );
}

function MiniDefaultDeviceSvg() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
      <rect x="34" y="14" width="52" height="92" rx="12" fill="#1E293B" />
      <rect x="40" y="24" width="40" height="68" rx="6" fill="url(#scrGrad)" />
      <circle cx="60" cy="99" r="3.5" fill="#94A3B8" />
      <defs>
        <linearGradient id="scrGrad" x1="40" y1="24" x2="80" y2="92" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function MiniPackageSvg() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-md" aria-hidden="true">
      <path d="M60 16l40 20v46l-40 22-40-22V36l40-20z" fill="#F59E0B" />
      <path d="M60 16l40 20-40 20-40-20 40-20z" fill="#FCD34D" />
      <path d="M60 56v48l40-22V36L60 56z" fill="#D97706" />
      <path d="M40 26l40 20v16l-10 5V51L30 31l10-5z" fill="#FEF3C7" opacity="0.85" />
    </svg>
  );
}

const BG_MAP: Record<string, { bg: string; label: string }> = {
  'water-bottles': { bg: 'bg-gradient-to-br from-teal-100 via-cyan-50 to-emerald-100', label: 'Bottle' },
  'id-cards': { bg: 'bg-gradient-to-br from-indigo-100 via-sky-50 to-violet-100', label: 'ID Card' },
  'books-and-notes': { bg: 'bg-gradient-to-br from-emerald-100 via-teal-50 to-lime-100', label: 'Notebook' },
  accessories: { bg: 'bg-gradient-to-br from-slate-200 via-indigo-50 to-sky-100', label: 'Accessory' },
  electronics: { bg: 'bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100', label: 'Electronics' },
  wallets: { bg: 'bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100', label: 'Wallet' },
  keys: { bg: 'bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100', label: 'Keys' },
  bags: { bg: 'bg-gradient-to-br from-sky-100 via-indigo-50 to-blue-100', label: 'Backpack' },
  clothing: { bg: 'bg-gradient-to-br from-emerald-100 via-slate-50 to-teal-100', label: 'Clothing' },
  other: { bg: 'bg-gradient-to-br from-amber-100 via-orange-50 to-indigo-100', label: 'Campus Item' },
};

export function ItemPlaceholder({
  categorySlug,
  className,
}: {
  categorySlug?: string;
  className?: string;
}) {
  const meta = (categorySlug && BG_MAP[categorySlug]) || BG_MAP.other!;
  const art =
    categorySlug === 'water-bottles' ? (
      <MiniBottleSvg />
    ) : categorySlug === 'id-cards' ? (
      <MiniIdCardSvg />
    ) : categorySlug === 'books-and-notes' ? (
      <MiniBookSvg />
    ) : categorySlug === 'accessories' ? (
      <MiniWatchSvg />
    ) : categorySlug === 'electronics' ? (
      <MiniDefaultDeviceSvg />
    ) : (
      <MiniPackageSvg />
    );

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden gap-1.5 transition-transform duration-[var(--duration-base)] group-hover:scale-[1.03]',
        meta.bg,
        className,
      )}
    >
      {art}
      <span className="sr-only">{meta.label}</span>
    </div>
  );
}
