export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of verified campus members reuniting with a lost item"
      className={className}
    >
      <circle cx="180" cy="140" r="118" fill="var(--color-surface)" opacity="0.1" />
      <circle cx="180" cy="140" r="88" fill="var(--color-accent)" opacity="0.22" />
      <rect
        x="76"
        y="64"
        width="208"
        height="152"
        rx="20"
        fill="var(--color-surface)"
        opacity="0.96"
      />
      <rect x="96" y="88" width="68" height="68" rx="14" fill="var(--color-accent-soft)" />
      <circle cx="130" cy="116" r="14" fill="var(--color-accent)" />
      <rect
        x="112"
        y="136"
        width="36"
        height="8"
        rx="4"
        fill="var(--color-primary)"
        opacity="0.3"
      />
      <rect
        x="180"
        y="96"
        width="82"
        height="10"
        rx="5"
        fill="var(--color-primary)"
        opacity="0.8"
      />
      <rect
        x="180"
        y="116"
        width="64"
        height="8"
        rx="4"
        fill="var(--color-secondary)"
        opacity="0.55"
      />
      <rect x="180" y="134" width="74" height="8" rx="4" fill="var(--color-border-strong)" />
      <rect x="96" y="176" width="166" height="22" rx="11" fill="var(--color-success-surface)" />
      <circle cx="112" cy="187" r="7" fill="var(--color-success)" />
      <path
        d="M108.5 187L111 189.5L115.5 184.5"
        stroke="var(--color-surface)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="128"
        y="183"
        width="96"
        height="8"
        rx="4"
        fill="var(--color-success)"
        opacity="0.5"
      />
    </svg>
  );
}
