import { describe, expect, it } from 'vitest';
import {
  applySynonyms,
  evaluateItemMatch,
  isMatchablePair,
  jaroWinklerSimilarity,
  type MatchableItemInput,
} from '@campus/shared';

const BASE_LOST: MatchableItemInput = {
  id: 'lost-1',
  type: 'lost',
  name: 'Wireless Noise Cancelling Headphones',
  categorySlug: 'electronics',
  locationBreadcrumb: 'Main Campus / Central Library / 2nd Floor Quiet Zone',
  incidentDate: '2026-12-20',
  description: 'Matte black wireless headphones left in dark zip case after studying.',
  status: 'lost',
};

describe('Rule-based Matching Engine (Phase 4)', () => {
  it('scores identical/near-identical compatible items as HIGH match', () => {
    const found: MatchableItemInput = {
      ...BASE_LOST,
      id: 'found-1',
      type: 'found',
      name: 'Matte Black Wireless Headphones',
      incidentDate: '2026-12-20',
      status: 'found',
    };

    const result = evaluateItemMatch(BASE_LOST, found);
    expect(result.breakdown.categoryScore).toBe(35);
    expect(result.breakdown.locationScore).toBe(20);
    expect(result.breakdown.dateScore).toBe(10);
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.matchClass).toBe('high');
    expect(result.breakdown.reasons.length).toBeGreaterThan(0);
  });

  it('gives zero date score if found strictly before lost date', () => {
    const foundEarlier: MatchableItemInput = {
      ...BASE_LOST,
      id: 'found-2',
      type: 'found',
      incidentDate: '2026-12-18',
      status: 'found',
    };
    const result = evaluateItemMatch(BASE_LOST, foundEarlier);
    expect(result.breakdown.dateScore).toBe(0);
  });

  it('applies hierarchical location scoring (building > campus > different)', () => {
    const sameBuilding = evaluateItemMatch(BASE_LOST, {
      ...BASE_LOST,
      id: 'f-b',
      type: 'found',
      locationBreadcrumb: 'Main Campus / Central Library / Printing Desk',
      status: 'found',
    });
    const sameCampus = evaluateItemMatch(BASE_LOST, {
      ...BASE_LOST,
      id: 'f-c',
      type: 'found',
      locationBreadcrumb: 'Main Campus / Student Union / Cafeteria',
      status: 'found',
    });
    const diffCampus = evaluateItemMatch(BASE_LOST, {
      ...BASE_LOST,
      id: 'f-d',
      type: 'found',
      locationBreadcrumb: 'North Campus / Science Center / Atrium',
      status: 'found',
    });

    expect(sameBuilding.breakdown.locationScore).toBe(13); // 20 * 0.65
    expect(sameCampus.breakdown.locationScore).toBe(6); // 20 * 0.3
    expect(diffCampus.breakdown.locationScore).toBe(0);
  });

  it('normalizes synonyms and calculates Jaro-Winkler similarity accurately', () => {
    expect(applySynonyms(['airpods', 'bag', 'flask'])).toEqual([
      'headphones',
      'backpack',
      'bottle',
    ]);
    expect(jaroWinklerSimilarity('Backpack', 'Backpak')).toBeGreaterThan(0.9);
    expect(jaroWinklerSimilarity('Wallet', 'Umbrella')).toBeLessThan(0.6);
  });

  it('blocks incompatible or closed item pairs from matching', () => {
    expect(isMatchablePair(BASE_LOST, { ...BASE_LOST, id: 'lost-2' })).toBe(false);
    expect(
      isMatchablePair(BASE_LOST, { ...BASE_LOST, id: 'f-ret', type: 'found', status: 'returned' }),
    ).toBe(false);
    expect(
      isMatchablePair(BASE_LOST, { ...BASE_LOST, id: 'f-exp', type: 'found', status: 'expired' }),
    ).toBe(false);
    expect(
      isMatchablePair(BASE_LOST, { ...BASE_LOST, id: 'f-ok', type: 'found', status: 'found' }),
    ).toBe(true);
  });

  it('honors custom admin weights and thresholds', () => {
    const found: MatchableItemInput = {
      ...BASE_LOST,
      id: 'f-custom',
      type: 'found',
      categorySlug: 'accessories',
      status: 'found',
    };
    const res = evaluateItemMatch(
      BASE_LOST,
      found,
      { category: 60, name: 10, location: 10, date: 10, description: 10 },
      { high: 80, possible: 50 },
    );
    expect(res.breakdown.categoryScore).toBe(30); // related 0.5 * 60
  });
});
