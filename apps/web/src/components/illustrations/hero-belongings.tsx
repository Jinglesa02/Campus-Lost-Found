/**
 * Warm, welcoming campus belongings SVG illustration built strictly from semantic palette tokens.
 * Features: backpack, keys, water bottle, campus ID card, and headphones.
 */
export function HeroBelongingsIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of everyday campus belongings including a backpack, water bottle, ID card, keys, and headphones"
      className={className}
    >
      {/* Soft background backdrop shapes */}
      <circle cx="268" cy="202" r="164" fill="var(--color-accent-soft)" />
      <ellipse cx="260" cy="346" rx="188" ry="18" fill="var(--color-border)" opacity="0.7" />
      <circle cx="430" cy="96" r="18" fill="var(--color-warning-surface)" />
      <circle cx="88" cy="118" r="12" fill="var(--color-success-surface)" />
      <path
        d="M110 74L114 84L124 88L114 92L110 102L106 92L96 88L106 84L110 74Z"
        fill="var(--color-accent)"
        opacity="0.45"
      />
      <path
        d="M412 248L415 255L422 258L415 261L412 268L409 261L402 258L409 255L412 248Z"
        fill="var(--color-warning)"
        opacity="0.65"
      />

      {/* Backpack */}
      <g transform="translate(152, 86)">
        {/* Handle */}
        <path
          d="M68 24C68 8 108 8 108 24"
          stroke="var(--color-primary)"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* Side strap */}
        <rect x="2" y="138" width="22" height="58" rx="11" fill="var(--color-secondary)" />
        {/* Main body */}
        <rect x="18" y="22" width="140" height="208" rx="42" fill="var(--color-primary)" />
        {/* Top flap accent */}
        <path
          d="M18 68C18 42.5949 38.5949 22 64 22H112C137.405 22 158 42.5949 158 68V108C158 119.046 149.046 128 138 128H38C26.9543 128 18 119.046 18 108V68Z"
          fill="var(--color-secondary)"
          opacity="0.38"
        />
        {/* Zipper line */}
        <path
          d="M38 112H138"
          stroke="var(--color-surface)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 6"
          opacity="0.7"
        />
        {/* Front pocket */}
        <rect
          x="40"
          y="142"
          width="96"
          height="68"
          rx="18"
          fill="var(--color-surface)"
          opacity="0.96"
        />
        <rect x="56" y="158" width="64" height="6" rx="3" fill="var(--color-accent)" />
        {/* Tag badge on backpack */}
        <rect
          x="108"
          y="176"
          width="16"
          height="16"
          rx="4"
          fill="var(--color-warning)"
          opacity="0.85"
        />
      </g>

      {/* Water Bottle */}
      <g transform="translate(86, 154)">
        <rect x="18" y="8" width="28" height="18" rx="6" fill="var(--color-primary)" />
        <rect x="24" y="0" width="16" height="10" rx="4" fill="var(--color-secondary)" />
        <rect x="6" y="26" width="52" height="156" rx="20" fill="var(--color-accent)" />
        <rect x="6" y="82" width="52" height="44" fill="var(--color-surface)" opacity="0.22" />
        <path
          d="M20 46V154"
          stroke="var(--color-surface)"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>

      {/* Campus ID Card */}
      <g transform="translate(310, 128) rotate(8)">
        <rect
          x="0"
          y="0"
          width="118"
          height="78"
          rx="12"
          fill="var(--color-surface)"
          stroke="var(--color-border-strong)"
          strokeWidth="2"
        />
        <rect x="0" y="0" width="118" height="18" rx="10" fill="var(--color-primary)" />
        <rect x="0" y="10" width="118" height="8" fill="var(--color-primary)" />
        {/* Photo box */}
        <rect x="12" y="28" width="32" height="36" rx="6" fill="var(--color-accent-soft)" />
        <circle cx="28" cy="40" r="7" fill="var(--color-accent)" />
        <path d="M18 59C18 53 23 50 28 50C33 50 38 53 38 59" fill="var(--color-accent)" />
        {/* Lines */}
        <rect
          x="54"
          y="32"
          width="50"
          height="6"
          rx="3"
          fill="var(--color-primary)"
          opacity="0.8"
        />
        <rect
          x="54"
          y="44"
          width="38"
          height="5"
          rx="2.5"
          fill="var(--color-secondary)"
          opacity="0.6"
        />
        <rect x="54" y="55" width="44" height="5" rx="2.5" fill="var(--color-border-strong)" />
      </g>

      {/* Keys */}
      <g transform="translate(322, 240) rotate(-14)">
        <circle cx="26" cy="26" r="20" stroke="var(--color-warning)" strokeWidth="6" fill="none" />
        <circle
          cx="46"
          cy="34"
          r="13"
          fill="var(--color-surface)"
          stroke="var(--color-warning)"
          strokeWidth="4"
        />
        <path
          d="M58 34H98M84 34V46M94 34V44"
          stroke="var(--color-warning)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="44" r="5" fill="var(--color-accent)" />
      </g>

      {/* Headphones */}
      <g transform="translate(66, 266) rotate(-12)">
        <path
          d="M12 48C12 22 32 6 54 6C76 6 96 22 96 48"
          stroke="var(--color-primary)"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="4" y="42" width="20" height="36" rx="10" fill="var(--color-accent)" />
        <rect x="84" y="42" width="20" height="36" rx="10" fill="var(--color-accent)" />
        <rect
          x="10"
          y="48"
          width="6"
          height="24"
          rx="3"
          fill="var(--color-surface)"
          opacity="0.45"
        />
        <rect
          x="92"
          y="48"
          width="6"
          height="24"
          rx="3"
          fill="var(--color-surface)"
          opacity="0.45"
        />
      </g>

      {/* Small verified check pill */}
      <g transform="translate(310, 304)">
        <rect
          x="0"
          y="0"
          width="134"
          height="36"
          rx="18"
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="1.5"
        />
        <circle cx="20" cy="18" r="10" fill="var(--color-success-surface)" />
        <path
          d="M15.5 18L18.5 21L24.5 15"
          stroke="var(--color-success)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="38"
          y="13"
          width="76"
          height="10"
          rx="5"
          fill="var(--color-primary)"
          opacity="0.16"
        />
      </g>
    </svg>
  );
}
