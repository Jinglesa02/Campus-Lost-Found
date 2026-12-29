import type { PublicItemDTO } from '@campus/types';

export interface MonthlySeriesPoint {
  label: string;
  lost: number;
  found: number;
}

export interface CategoryCountPoint {
  label: string;
  count: number;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Computes monthly lost/found counts and category totals from the exact same `items`
 * array used for dashboard stat cards and the Lost vs Found donut chart.
 */
export function computeItemAnalytics(items: readonly PublicItemDTO[]): {
  monthlySeries: MonthlySeriesPoint[];
  topCategories: CategoryCountPoint[];
} {
  const monthBuckets = new Map<string, { label: string; lost: number; found: number }>();
  const categoryCounts = new Map<string, number>();

  for (const item of items) {
    const rawMonth = item.incidentDate.slice(0, 7); // YYYY-MM
    if (/^\d{4}-\d{2}$/.test(rawMonth)) {
      const monthIdx = Number(rawMonth.slice(5, 7)) - 1;
      const yearShort = rawMonth.slice(2, 4);
      const label = `${MONTH_NAMES[monthIdx] ?? rawMonth} '${yearShort}`;
      const existing = monthBuckets.get(rawMonth) ?? { label, lost: 0, found: 0 };
      if (item.type === 'lost') existing.lost += 1;
      else existing.found += 1;
      monthBuckets.set(rawMonth, existing);
    }

    categoryCounts.set(item.categoryName, (categoryCounts.get(item.categoryName) ?? 0) + 1);
  }

  const monthlySeries = Array.from(monthBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, val]) => val);

  const topCategories = Array.from(categoryCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return { monthlySeries, topCategories };
}
