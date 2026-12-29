// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { canClaimItem, evaluateItemMatch } from '@campus/shared';
import { DEV_MATCHES, DEV_PUBLIC_ITEMS } from '@/dev/seed-data';
import { computeItemAnalytics } from '@/lib/analytics';
import { signDemoSessionToken, verifyDemoSessionToken } from '@/lib/demo-token';

describe('Review Fixes Verification', () => {
  it('enforces canClaimItem strictly (blocks pending_verification, lost, claimed, returned, expired)', () => {
    expect(canClaimItem({ type: 'found', status: 'found' }).allowed).toBe(true);
    expect(canClaimItem({ type: 'found', status: 'pending_verification' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'claim_requested' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'verified' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'ready_for_collection' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'returned' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'rejected' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'found', status: 'expired' }).allowed).toBe(false);
    expect(canClaimItem({ type: 'lost', status: 'lost' }).allowed).toBe(false);

    // Specifically verify LF-2026-105 is blocked
    const item105 = DEV_PUBLIC_ITEMS.find((i) => i.id === 'LF-2026-105');
    expect(item105?.status).toBe('pending_verification');
    expect(canClaimItem(item105!).allowed).toBe(false);
  });

  it('computes match breakdowns whose 5 components sum accurately to score', () => {
    for (const match of DEV_MATCHES) {
      const sum =
        match.breakdown.categoryScore +
        match.breakdown.nameScore +
        match.breakdown.locationScore +
        match.breakdown.dateScore +
        match.breakdown.descriptionScore;
      expect(sum).toBe(match.score);
    }

    const lost = DEV_PUBLIC_ITEMS.find((i) => i.id === 'LF-2026-102')!;
    const found = DEV_PUBLIC_ITEMS.find((i) => i.id === 'LF-2026-101')!;
    const live = evaluateItemMatch(
      { ...lost, categorySlug: 'electronics' },
      { ...found, categorySlug: 'electronics' },
    );
    const liveSum =
      Math.round(
        (live.breakdown.categoryScore +
          live.breakdown.nameScore +
          live.breakdown.locationScore +
          live.breakdown.dateScore +
          live.breakdown.descriptionScore) *
          100,
      ) / 100;
    expect(liveSum).toBe(live.score);
  });

  it('computes admin analytics strictly from the same items dataset', () => {
    const { monthlySeries, topCategories } = computeItemAnalytics(DEV_PUBLIC_ITEMS);
    const categorySum = topCategories.reduce((acc, c) => acc + c.count, 0);
    const monthLostSum = monthlySeries.reduce((acc, m) => acc + m.lost, 0);
    const monthFoundSum = monthlySeries.reduce((acc, m) => acc + m.found, 0);

    expect(categorySum).toBe(DEV_PUBLIC_ITEMS.length);
    expect(monthLostSum + monthFoundSum).toBe(DEV_PUBLIC_ITEMS.length);
    expect(monthLostSum).toBe(DEV_PUBLIC_ITEMS.filter((i) => i.type === 'lost').length);
    expect(monthFoundSum).toBe(DEV_PUBLIC_ITEMS.filter((i) => i.type === 'found').length);
  });

  it('signs and verifies isolated demo session tokens and rejects tampering', async () => {
    const token = await signDemoSessionToken('staff');
    expect(await verifyDemoSessionToken(token)).toBe('staff');
    expect(await verifyDemoSessionToken(token.replace('staff', 'super_admin'))).toBeNull();
    expect(await verifyDemoSessionToken('invalid.token')).toBeNull();
  });
});
