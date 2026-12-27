import type {
  MatchClass,
  MatchFactorBreakdown,
  MatchingThresholds,
  MatchingWeights,
} from '@campus/types';
import { DEFAULT_MATCHING_THRESHOLDS, DEFAULT_MATCHING_WEIGHTS } from './constants';
import { normalizeText, tokenizeKeywords } from './text';

const SYNONYMS: Record<string, string> = {
  earbuds: 'headphones',
  earphones: 'headphones',
  airpods: 'headphones',
  headset: 'headphones',
  bag: 'backpack',
  rucksack: 'backpack',
  satchel: 'backpack',
  flask: 'bottle',
  tumbler: 'bottle',
  thermos: 'bottle',
  cellphone: 'phone',
  smartphone: 'phone',
  mobile: 'phone',
  notebook: 'book',
  notes: 'book',
  textbook: 'book',
  purse: 'wallet',
  billfold: 'wallet',
  card: 'id',
};

const RELATED_CATEGORIES: Readonly<Record<string, readonly string[]>> = {
  electronics: ['accessories'],
  accessories: ['electronics', 'bags', 'wallets'],
  wallets: ['accessories', 'id-cards'],
  'id-cards': ['wallets'],
  bags: ['accessories'],
};

export interface MatchableItemInput {
  id: string;
  type: 'lost' | 'found';
  name: string;
  categorySlug: string;
  locationBreadcrumb: string;
  incidentDate: string; // YYYY-MM-DD
  description: string;
  status: string;
}

export interface MatchEvaluationResult {
  score: number;
  matchClass: MatchClass;
  breakdown: MatchFactorBreakdown;
}

export function applySynonyms(tokens: readonly string[]): string[] {
  return Array.from(new Set(tokens.map((t) => SYNONYMS[t] ?? t)));
}

/**
 * Pure Jaro-Winkler string similarity in [0, 1].
 */
export function jaroWinklerSimilarity(aRaw: string, bRaw: string): number {
  const a = normalizeText(aRaw);
  const b = normalizeText(bRaw);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const matchDistance = Math.floor(Math.max(a.length, b.length) / 2) - 1;
  const aMatches = new Array<boolean>(a.length).fill(false);
  const bMatches = new Array<boolean>(b.length).fill(false);

  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    const start = Math.max(0, i - matchDistance);
    const end = Math.min(i + matchDistance + 1, b.length);
    for (let j = start; j < end; j++) {
      if (bMatches[j] || a[i] !== b[j]) continue;
      aMatches[i] = true;
      bMatches[j] = true;
      matches++;
      break;
    }
  }

  if (matches === 0) return 0;

  let t = 0;
  let k = 0;
  for (let i = 0; i < a.length; i++) {
    if (!aMatches[i]) continue;
    while (!bMatches[k]) k++;
    if (a[i] !== b[k]) t++;
    k++;
  }

  const jaro = (matches / a.length + matches / b.length + (matches - t / 2) / matches) / 3;

  let prefix = 0;
  for (let i = 0; i < Math.min(4, a.length, b.length); i++) {
    if (a[i] === b[i]) prefix++;
    else break;
  }

  return Math.min(1, jaro + prefix * 0.1 * (1 - jaro));
}

function jaccardOverlap(aTokens: readonly string[], bTokens: readonly string[]): number {
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const aSet = new Set(aTokens);
  const bSet = new Set(bTokens);
  let shared = 0;
  for (const token of aSet) {
    if (bSet.has(token)) shared++;
  }
  const union = new Set([...aSet, ...bSet]).size;
  return union === 0 ? 0 : shared / union;
}

function normalizeWeights(weights: MatchingWeights): MatchingWeights {
  const total =
    weights.category + weights.name + weights.location + weights.date + weights.description;
  // Support either 0..1 decimals or 0..100 integers transparently
  const scale = total > 2 ? total : total || 1;
  return {
    category: (weights.category / scale) * 100,
    name: (weights.name / scale) * 100,
    location: (weights.location / scale) * 100,
    date: (weights.date / scale) * 100,
    description: (weights.description / scale) * 100,
  };
}

function parseLocationParts(breadcrumb: string): string[] {
  return breadcrumb
    .split('/')
    .map((p) => normalizeText(p))
    .filter(Boolean);
}

/**
 * Classifies a 0–100 weighted match score into High / Possible / Low.
 */
export function classifyMatchScore(
  score: number,
  thresholds: MatchingThresholds = DEFAULT_MATCHING_THRESHOLDS,
): MatchClass {
  if (score >= thresholds.high) return 'high';
  if (score >= thresholds.possible) return 'possible';
  return 'low';
}

export function isMatchablePair(a: MatchableItemInput, b: MatchableItemInput): boolean {
  if (a.id === b.id || a.type === b.type) return false;
  const blocked = new Set(['returned', 'expired', 'rejected']);
  return !blocked.has(a.status) && !blocked.has(b.status);
}

/**
 * Deterministic rule-based matching engine (default weights: 35 / 25 / 20 / 10 / 10).
 * Never uses randomness and never reads private identifying details.
 */
export function evaluateItemMatch(
  lostItem: MatchableItemInput,
  foundItem: MatchableItemInput,
  weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS,
  thresholds: MatchingThresholds = DEFAULT_MATCHING_THRESHOLDS,
): MatchEvaluationResult {
  const w = normalizeWeights(weights);
  const reasons: string[] = [];

  // 1. Category (default 35%)
  let catRatio = 0;
  const lostCat = lostItem.categorySlug.toLowerCase();
  const foundCat = foundItem.categorySlug.toLowerCase();
  if (lostCat === foundCat) {
    catRatio = 1;
    reasons.push(`Exact category match: ${lostCat}`);
  } else if (RELATED_CATEGORIES[lostCat]?.includes(foundCat)) {
    catRatio = 0.5;
    reasons.push(`Related category match: ${lostCat} ↔ ${foundCat}`);
  }

  // 2. Item name (default 25%) — blend of Jaro-Winkler and synonym-aware keyword overlap
  const lostNameTokens = applySynonyms(tokenizeKeywords(lostItem.name));
  const foundNameTokens = applySynonyms(tokenizeKeywords(foundItem.name));
  const jwName = jaroWinklerSimilarity(lostItem.name, foundItem.name);
  const tokName = jaccardOverlap(lostNameTokens, foundNameTokens);
  const nameRatio = Math.min(1, Math.max(jwName * 0.6 + tokName * 0.4, tokName));
  if (nameRatio >= 0.6) {
    reasons.push('Strong title similarity');
  } else if (nameRatio >= 0.3) {
    reasons.push('Partial title keyword match');
  }

  // 3. Location hierarchy (default 20%): same area=1, same building=0.65, same campus=0.3
  const lostParts = parseLocationParts(lostItem.locationBreadcrumb);
  const foundParts = parseLocationParts(foundItem.locationBreadcrumb);
  let locRatio = 0;
  if (lostParts.length > 0 && foundParts.length > 0) {
    if (lostParts.join('/') === foundParts.join('/')) {
      locRatio = 1;
      reasons.push('Exact location match');
    } else if (lostParts[0] === foundParts[0] && lostParts[1] && lostParts[1] === foundParts[1]) {
      locRatio = 0.65;
      reasons.push('Same campus building');
    } else if (lostParts[0] === foundParts[0]) {
      locRatio = 0.3;
      reasons.push('Same campus');
    }
  }

  // 4. Date proximity (default 10%): zero if found strictly before lost
  const lostMs = Date.parse(`${lostItem.incidentDate}T00:00:00Z`);
  const foundMs = Date.parse(`${foundItem.incidentDate}T00:00:00Z`);
  const diffDays = (foundMs - lostMs) / 86400000;
  let dateRatio = 0;
  if (!Number.isNaN(diffDays) && diffDays >= 0) {
    if (diffDays === 0) {
      dateRatio = 1;
      reasons.push('Reported on the same day');
    } else if (diffDays <= 14) {
      dateRatio = Math.max(0.1, 1 - diffDays / 14);
      reasons.push(`Found ${Math.round(diffDays)} day(s) after lost date`);
    }
  }

  // 5. Description keyword overlap (default 10%)
  const lostDescTokens = applySynonyms(tokenizeKeywords(lostItem.description));
  const foundDescTokens = applySynonyms(tokenizeKeywords(foundItem.description));
  const descRatio = jaccardOverlap(lostDescTokens, foundDescTokens);
  if (descRatio >= 0.3) {
    reasons.push('Matching public description keywords');
  }

  const categoryScore = Math.round(w.category * catRatio * 100) / 100;
  const nameScore = Math.round(w.name * nameRatio * 100) / 100;
  const locationScore = Math.round(w.location * locRatio * 100) / 100;
  const dateScore = Math.round(w.date * dateRatio * 100) / 100;
  const descriptionScore = Math.round(w.description * descRatio * 100) / 100;

  const score = Math.min(
    100,
    Math.round((categoryScore + nameScore + locationScore + dateScore + descriptionScore) * 100) /
      100,
  );

  return {
    score,
    matchClass: classifyMatchScore(score, thresholds),
    breakdown: {
      categoryScore,
      nameScore,
      locationScore,
      dateScore,
      descriptionScore,
      reasons,
    },
  };
}
