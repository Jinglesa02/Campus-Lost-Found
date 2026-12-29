import { describe, expect, it } from 'vitest';
import {
  adminSettingsSchema,
  claimSubmissionSchema,
  createRegisterSchema,
  reportFoundItemSchema,
  reportLostItemSchema,
} from '@campus/validation';
import { DEV_PUBLIC_ITEMS } from '@/dev/seed-data';
import { DEV_PRIVATE_DETAILS_BY_ITEM_ID } from '@/dev/server-private-details';

describe('Phase 2 validation & privacy guarantees', () => {
  it('enforces allowed college email domains and password rules on registration', () => {
    const schema = createRegisterSchema(['campus.edu']);
    const valid = schema.safeParse({
      fullName: 'Ananya Rao',
      email: 'ananya@campus.edu',
      studentId: 'CS2024-118',
      departmentId: 'dept-cs',
      password: 'Password1',
      confirmPassword: 'Password1',
      acceptTerms: true,
    });
    expect(valid.success).toBe(true);

    const badDomain = schema.safeParse({
      fullName: 'Ananya Rao',
      email: 'ananya@gmail.com',
      studentId: 'CS2024-118',
      departmentId: 'dept-cs',
      password: 'Password1',
      confirmPassword: 'Password1',
      acceptTerms: true,
    });
    expect(badDomain.success).toBe(false);
  });

  it('rejects future dates and requires private details on found reports', () => {
    const futureDate = '2099-12-31';
    expect(
      reportLostItemSchema.safeParse({
        type: 'lost',
        name: 'Backpack',
        categoryId: 'cat-bags',
        description: 'Navy blue backpack with two pockets.',
        campus: 'Main Campus',
        building: 'Central Library',
        area: '2nd Floor',
        incidentDate: futureDate,
      }).success,
    ).toBe(false);

    expect(
      reportFoundItemSchema.safeParse({
        type: 'found',
        name: 'Backpack',
        categoryId: 'cat-bags',
        description: 'Navy blue backpack with two pockets.',
        campus: 'Main Campus',
        building: 'Central Library',
        area: '2nd Floor',
        incidentDate: '2026-12-20',
        privateIdentifyingMarks: '',
      }).success,
    ).toBe(false);
  });

  it('validates claim truth checkbox and proof description', () => {
    expect(
      claimSubmissionSchema.safeParse({
        ownershipProof: 'Small teal sticker inside the left earcup shell.',
        confirmTruth: true,
      }).success,
    ).toBe(true);

    expect(
      claimSubmissionSchema.safeParse({
        ownershipProof: 'Small teal sticker inside the left earcup shell.',
        confirmTruth: false,
      }).success,
    ).toBe(false);
  });

  it('requires admin matching weights to sum to 100 and ordered thresholds', () => {
    const base = {
      institutionName: 'Campus Lost & Found',
      allowedEmailDomains: 'campus.edu',
      itemExpiryDays: 30,
      expiryReminderDaysBefore: 5,
      unclaimedRetentionDays: 60,
      weightCategory: 35,
      weightName: 25,
      weightLocation: 20,
      weightDate: 10,
      weightDescription: 10,
      thresholdHigh: 75,
      thresholdPossible: 50,
    };
    expect(adminSettingsSchema.safeParse(base).success).toBe(true);
    expect(adminSettingsSchema.safeParse({ ...base, weightCategory: 50 }).success).toBe(false);
    expect(
      adminSettingsSchema.safeParse({ ...base, thresholdHigh: 40, thresholdPossible: 50 }).success,
    ).toBe(false);
  });

  it('never leaks private identifying details inside DEV_PUBLIC_ITEMS', () => {
    const publicJson = JSON.stringify(DEV_PUBLIC_ITEMS).toLowerCase();
    for (const priv of Object.values(DEV_PRIVATE_DETAILS_BY_ITEM_ID)) {
      if (priv.identifyingMarks) {
        expect(publicJson).not.toContain(priv.identifyingMarks.toLowerCase());
      }
      if (priv.engravingOrSerialSnippet) {
        expect(publicJson).not.toContain(priv.engravingOrSerialSnippet.toLowerCase());
      }
      if (priv.hiddenContents) {
        expect(publicJson).not.toContain(priv.hiddenContents.toLowerCase());
      }
    }
    expect(publicJson).not.toContain('privatedetails');
  });
});
