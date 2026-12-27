const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'with',
  'near',
  'in',
  'on',
  'at',
  'to',
  'of',
  'for',
  'my',
  'was',
  'is',
  'it',
]);

/**
 * Normalizes user text for search, duplicate warnings, and rule-based matching.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeKeywords(input: string): string[] {
  const normalized = normalizeText(input);
  if (!normalized) return [];
  return Array.from(
    new Set(normalized.split(' ').filter((token) => token.length > 1 && !STOP_WORDS.has(token))),
  );
}
