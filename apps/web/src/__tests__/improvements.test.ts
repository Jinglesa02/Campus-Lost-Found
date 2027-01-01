// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { reportLostItemSchema } from '@campus/validation';
import { CUSTOM_LOCATION_OPTION, resolveLocationFields } from '@/lib/locations';
import { hashSecret } from '@/lib/server/email-verification';

describe('Flexible location reporting & email verification helpers', () => {
  it('accepts predefined campus + specific location + optional details', () => {
    const parsed = reportLostItemSchema.safeParse({
      type: 'lost',
      name: 'Blue Backpack',
      categoryId: 'cat-bags',
      description: 'Medium blue backpack with front zip pocket.',
      campus: 'Main Campus',
      building: 'CSE Department',
      locationDetails: 'Second floor, Room 204',
      incidentDate: '2026-12-20',
    });
    expect(parsed.success).toBe(true);

    const resolved = resolveLocationFields({
      campus: 'Main Campus',
      building: 'CSE Department',
      locationDetails: 'Second floor, Room 204',
    });
    expect(resolved.campus).toBe('Main Campus');
    expect(resolved.specificLocation).toBe('CSE Department');
    expect(resolved.locationDetails).toBe('Second floor, Room 204');
    expect(resolved.locationBreadcrumb).toBe('Main Campus / CSE Department / Second floor, Room 204');
  });

  it('requires customLocation text when Custom Location is selected', () => {
    const missing = reportLostItemSchema.safeParse({
      type: 'lost',
      name: 'Steel Bottle',
      categoryId: 'cat-bottles',
      description: 'Insulated steel bottle with black cap.',
      campus: 'North Campus',
      building: CUSTOM_LOCATION_OPTION,
      customLocation: '',
      locationDetails: 'Near the main entrance',
      incidentDate: '2026-12-20',
    });
    expect(missing.success).toBe(false);

    const valid = reportLostItemSchema.safeParse({
      type: 'lost',
      name: 'Steel Bottle',
      categoryId: 'cat-bottles',
      description: 'Insulated steel bottle with black cap.',
      campus: 'North Campus',
      building: CUSTOM_LOCATION_OPTION,
      customLocation: 'Near Bus Stand',
      locationDetails: 'Opposite security gate',
      incidentDate: '2026-12-20',
    });
    expect(valid.success).toBe(true);

    const resolved = resolveLocationFields({
      campus: 'North Campus',
      building: CUSTOM_LOCATION_OPTION,
      customLocation: 'Near Bus Stand',
      locationDetails: 'Opposite security gate',
    });
    expect(resolved.specificLocation).toBe('Near Bus Stand');
    expect(resolved.locationBreadcrumb).toBe('North Campus / Near Bus Stand / Opposite security gate');
  });

  it('hashes verification tokens deterministically with SHA-256 without returning plaintext', () => {
    const raw = 'secure-random-token-12345';
    const digest = hashSecret(raw);
    expect(digest).not.toBe(raw);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSecret(raw)).toBe(digest);
  });
});
