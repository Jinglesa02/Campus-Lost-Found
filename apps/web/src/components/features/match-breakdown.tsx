import type { MatchFactorBreakdown } from '@campus/types';
import { ProgressBar } from '@/components/ui/progress-bar';

export function MatchBreakdown({ breakdown }: { breakdown: MatchFactorBreakdown }) {
  const rows = [
    { label: 'Category', value: breakdown.categoryScore, max: 35 },
    { label: 'Item Name', value: breakdown.nameScore, max: 25 },
    { label: 'Location', value: breakdown.locationScore, max: 20 },
    { label: 'Date Proximity', value: breakdown.dateScore, max: 10 },
    { label: 'Description Overlap', value: breakdown.descriptionScore, max: 10 },
  ];

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-text-main">{row.label}</span>
            <span className="text-text-muted">
              {row.value} / {row.max} pts
            </span>
          </div>
          <ProgressBar
            value={row.value}
            max={row.max}
            tone={
              row.value / row.max >= 0.7
                ? 'success'
                : row.value / row.max >= 0.4
                  ? 'warning'
                  : 'primary'
            }
            label={`${row.label} score`}
          />
        </div>
      ))}

      {breakdown.reasons.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-[var(--radius-md)] bg-surface-subtle p-3 text-xs text-text-muted">
          {breakdown.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
