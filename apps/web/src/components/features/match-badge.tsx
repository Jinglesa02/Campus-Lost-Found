import type { MatchClass } from '@campus/types';
import { Badge, type BadgeTone } from '@/components/ui/badge';

const MATCH_META: Record<MatchClass, { label: string; tone: BadgeTone }> = {
  high: { label: 'High Match', tone: 'success' },
  possible: { label: 'Possible Match', tone: 'warning' },
  low: { label: 'Low Match', tone: 'neutral' },
};

export function MatchBadge({ score, matchClass }: { score: number; matchClass: MatchClass }) {
  const meta = MATCH_META[matchClass];
  return (
    <Badge tone={meta.tone}>
      {score}% · {meta.label}
    </Badge>
  );
}
