import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MATCHING_WEIGHTS,
  canAccessStaffPermission,
  canTransitionItemStatus,
  classifyMatchScore,
  getDefaultHomeRoute,
  normalizeText,
  tokenizeKeywords,
} from '@campus/shared';
import { createAllowedDomainEmailSchema, uuidSchema } from '@campus/validation';
import { designTokens } from '@campus/ui';

describe('Phase 1 foundation shared utilities', () => {
  it('defines default matching weights summing to 1.0 (35/25/20/10/10)', () => {
    const sum =
      DEFAULT_MATCHING_WEIGHTS.category +
      DEFAULT_MATCHING_WEIGHTS.name +
      DEFAULT_MATCHING_WEIGHTS.location +
      DEFAULT_MATCHING_WEIGHTS.date +
      DEFAULT_MATCHING_WEIGHTS.description;
    expect(sum).toBeCloseTo(1.0, 5);
  });

  it('includes all 10 required item categories', () => {
    expect(DEFAULT_CATEGORIES).toHaveLength(10);
  });

  it('normalizes text and strips stop words cleanly', () => {
    expect(normalizeText('Café  Wallet!! (Blue)')).toBe('cafe wallet blue');
    expect(tokenizeKeywords('A black leather wallet near the library')).toEqual([
      'black',
      'leather',
      'wallet',
      'library',
    ]);
  });

  it('classifies match scores using default thresholds', () => {
    expect(classifyMatchScore(82)).toBe('high');
    expect(classifyMatchScore(60)).toBe('possible');
    expect(classifyMatchScore(30)).toBe('low');
  });

  it('prevents students from transitioning items to returned', () => {
    expect(canTransitionItemStatus('ready_for_collection', 'returned', 'student').allowed).toBe(
      false,
    );
    expect(canTransitionItemStatus('ready_for_collection', 'returned', 'staff').allowed).toBe(true);
    expect(canTransitionItemStatus('returned', 'found', 'super_admin').allowed).toBe(false);
  });

  it('enforces role-based home routes and staff permissions', () => {
    expect(getDefaultHomeRoute('student')).toBe('/dashboard');
    expect(getDefaultHomeRoute('staff')).toBe('/staff/dashboard');
    expect(getDefaultHomeRoute('super_admin')).toBe('/admin/dashboard');

    expect(canAccessStaffPermission('student', ['can_verify_claims'], 'can_verify_claims')).toBe(
      false,
    );
    expect(canAccessStaffPermission('staff', ['can_verify_claims'], 'can_verify_claims')).toBe(
      true,
    );
    expect(canAccessStaffPermission('staff', ['can_moderate'], 'can_verify_claims')).toBe(false);
    expect(canAccessStaffPermission('super_admin', [], 'can_verify_claims')).toBe(true);
  });

  it('validates allowed email domains and UUIDs', () => {
    const schema = createAllowedDomainEmailSchema(['campus.edu', 'uni.edu']);
    expect(schema.safeParse('alex@campus.edu').success).toBe(true);
    expect(schema.safeParse('alex@gmail.com').success).toBe(false);
    expect(uuidSchema.safeParse('550e8400-e29b-41d4-a716-446655440000').success).toBe(true);
    expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
  });

  it('exports the exact semantic design tokens', () => {
    expect(designTokens.colors.primary).toBe('#1E1B4B');
    expect(designTokens.colors.accent).toBe('#4F46E5');
    expect(designTokens.colors.background).toBe('#FAFBFD');
    expect(designTokens.colors.success).toBe('#10B981');
  });
});
