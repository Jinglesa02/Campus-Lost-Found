export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of verified campus belongings matched securely"
      className={className}
    >
      {/* Ambient soft halo rings */}
      <circle cx="200" cy="140" r="122" fill="#FFFFFF" opacity="0.06" />
      <circle cx="200" cy="140" r="96" stroke="#FFFFFF" strokeOpacity="0.14" strokeDasharray="6 6" />

      {/* Back tilted secondary card */}
      <g transform="rotate(-6 140 120)">
        <rect x="64" y="64" width="150" height="106" rx="16" fill="#FFFFFF" fillOpacity="0.14" />
        <rect x="82" y="84" width="44" height="44" rx="10" fill="#818CF8" fillOpacity="0.45" />
        <rect x="138" y="90" width="58" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="138" y="108" width="42" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.28" />
      </g>

      {/* Main elevated glass card */}
      <rect x="88" y="66" width="224" height="150" rx="22" fill="#FFFFFF" fillOpacity="0.96" />

      {/* Soft thumbnail box with compass/item mark */}
      <rect x="108" y="88" width="70" height="70" rx="16" fill="#EEF2FF" />
      <rect x="122" y="102" width="42" height="42" rx="12" fill="#4F46E5" />
      <circle cx="143" cy="118" r="7" fill="#FFFFFF" fillOpacity="0.95" />
      <rect x="131" y="129" width="24" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.6" />

      {/* Text bars */}
      <rect x="194" y="94" width="96" height="11" rx="5.5" fill="#1E1B4B" fillOpacity="0.88" />
      <rect x="194" y="114" width="74" height="8" rx="4" fill="#64748B" fillOpacity="0.48" />
      <rect x="194" y="131" width="84" height="8" rx="4" fill="#CBD5E1" fillOpacity="0.8" />

      {/* Verification pill */}
      <rect x="108" y="176" width="184" height="24" rx="12" fill="#ECFDF5" />
      <circle cx="124" cy="188" r="7.5" fill="#10B981" />
      <path
        d="M120.5 188L123 190.5L127.5 185.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="140" y="184" width="108" height="8" rx="4" fill="#059669" fillOpacity="0.45" />

      {/* Floating verified badge top-right */}
      <rect x="278" y="42" width="78" height="32" rx="16" fill="#10B981" />
      <circle cx="297" cy="58" r="7" fill="#FFFFFF" fillOpacity="0.25" />
      <path
        d="M294 58L296.2 60.2L300.2 55.8"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="311" y="54" width="32" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.92" />

      {/* Subtle spark accents */}
      <path
        d="M54 196L56.5 202L62.5 204.5L56.5 207L54 213L51.5 207L45.5 204.5L51.5 202L54 196Z"
        fill="#5EEAD4"
        fillOpacity="0.85"
      />
      <circle cx="348" cy="196" r="5" fill="#A5B4FC" fillOpacity="0.7" />
      <circle cx="72" cy="56" r="4" fill="#FDE68A" fillOpacity="0.75" />
    </svg>
  );
}
