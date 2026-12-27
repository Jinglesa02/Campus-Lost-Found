import type { MatchingThresholds, MatchingWeights } from '@campus/types';

export const DEFAULT_CATEGORIES = [
  { slug: 'id-cards', name: 'ID Cards', requiresDeposit: true },
  { slug: 'electronics', name: 'Electronics', requiresDeposit: true },
  { slug: 'books-and-notes', name: 'Books and Notes', requiresDeposit: false },
  { slug: 'bags', name: 'Bags', requiresDeposit: false },
  { slug: 'wallets', name: 'Wallets', requiresDeposit: true },
  { slug: 'keys', name: 'Keys', requiresDeposit: true },
  { slug: 'water-bottles', name: 'Water Bottles', requiresDeposit: false },
  { slug: 'accessories', name: 'Accessories', requiresDeposit: false },
  { slug: 'clothing', name: 'Clothing', requiresDeposit: false },
  { slug: 'other', name: 'Other', requiresDeposit: false },
] as const;

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  category: 0.35,
  name: 0.25,
  location: 0.2,
  date: 0.1,
  description: 0.1,
};

export const DEFAULT_MATCHING_THRESHOLDS: MatchingThresholds = {
  high: 75,
  possible: 50,
};

export const DEFAULT_POLICY_VALUES = {
  itemExpiryDays: 30,
  expiryReminderDaysBefore: 5,
  unclaimedRetentionDays: 60,
  maxImageSizeBytes: 5 * 1024 * 1024, // 5 MB
  maxImagesPerItem: 5,
  defaultPageSize: 12,
  maxPageSize: 50,
} as const;
