'use client';

/**
 * Lightweight, accessible, token-styled SVG charts.
 * Zero third-party React 19 peer issues and full dark-mode token compatibility.
 */

export function PairedBarChart({
  data,
  legendA = 'Lost',
  legendB = 'Found',
}: {
  data: readonly { label: string; lost: number; found: number }[];
  legendA?: string;
  legendB?: string;
}) {
  const maxVal = Math.max(1, ...data.flatMap((d) => [d.lost, d.found]));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />
          {legendA}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-accent" aria-hidden="true" />
          {legendB}
        </span>
      </div>

      <div
        className="grid h-48 grid-cols-6 items-end gap-2 sm:gap-4"
        role="img"
        aria-label="Monthly lost vs found bar chart"
      >
        {data.map((item) => {
          const lostH = Math.round((item.lost / maxVal) * 100);
          const foundH = Math.round((item.found / maxVal) * 100);
          return (
            <div key={item.label} className="flex h-full flex-col items-center justify-end gap-1.5">
              <div className="flex h-36 w-full items-end justify-center gap-1">
                <div
                  title={`${legendA}: ${item.lost}`}
                  className="w-3 rounded-t-[var(--radius-sm)] bg-primary transition-all sm:w-4"
                  style={{ height: `${Math.max(6, lostH)}%` }}
                />
                <div
                  title={`${legendB}: ${item.found}`}
                  className="w-3 rounded-t-[var(--radius-sm)] bg-accent transition-all sm:w-4"
                  style={{ height: `${Math.max(6, foundH)}%` }}
                />
              </div>
              <span className="text-xs font-medium text-text-muted">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ data }: { data: readonly { label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="space-y-3">
      {data.map((row) => (
        <div key={row.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-main">{row.label}</span>
            <span className="text-text-muted">{row.count}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${Math.round((row.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DonutSplitChart({
  lostCount,
  foundCount,
}: {
  lostCount: number;
  foundCount: number;
}) {
  const total = Math.max(1, lostCount + foundCount);
  const foundPct = Math.round((foundCount / total) * 100);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const foundStroke = (foundPct / 100) * circumference;

  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg
        viewBox="0 0 128 128"
        className="h-36 w-36"
        role="img"
        aria-label={`Lost ${lostCount}, Found ${foundCount}`}
      >
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="16"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="16"
          strokeDasharray={`${foundStroke} ${circumference}`}
          strokeLinecap="butt"
          transform="rotate(-90 64 64)"
        />
        <text x="64" y="60" textAnchor="middle" className="fill-text-main text-xl font-semibold">
          {lostCount + foundCount}
        </text>
        <text x="64" y="78" textAnchor="middle" className="fill-text-muted text-[11px]">
          Total Items
        </text>
      </svg>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-sm bg-primary" aria-hidden="true" />
          <span className="text-text-muted">Lost:</span>
          <span className="font-semibold text-text-main">{lostCount}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-sm bg-accent" aria-hidden="true" />
          <span className="text-text-muted">Found:</span>
          <span className="font-semibold text-text-main">{foundCount}</span>
        </div>
      </div>
    </div>
  );
}
