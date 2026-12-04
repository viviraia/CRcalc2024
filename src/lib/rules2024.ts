// Encounter-building rules from the 2024 Dungeon Master's Guide.
// No group-size multiplier: total monster XP is compared directly to the party's budget.

export type Difficulty = 'low' | 'moderate' | 'high';
export type Budget = Record<Difficulty, number>;
export type Rating = 'None' | 'Trivial' | 'Low' | 'Moderate' | 'High' | 'Beyond High';

export interface PartyGroup {
  count: number;
  level: number;
}

/** XP Budget per Character, indexed by level (1-20): [low, moderate, high]. */
export const XP_BUDGET: Record<number, [number, number, number]> = {
  1: [50, 75, 100],
  2: [100, 150, 200],
  3: [150, 225, 400],
  4: [250, 375, 500],
  5: [500, 750, 1100],
  6: [600, 1000, 1400],
  7: [750, 1300, 1700],
  8: [1000, 1700, 2100],
  9: [1300, 2000, 2600],
  10: [1600, 2300, 3100],
  11: [1900, 2900, 4100],
  12: [2200, 3700, 4700],
  13: [2600, 4200, 5400],
  14: [2900, 4900, 6200],
  15: [3300, 5400, 7800],
  16: [3800, 6100, 9800],
  17: [4500, 7200, 11700],
  18: [5000, 8700, 14200],
  19: [5500, 10700, 17200],
  20: [6400, 13200, 22000],
};

/** XP by Challenge Rating, in ascending CR order. */
export const CR_XP: [string, number][] = [
  ['0', 10], ['1/8', 25], ['1/4', 50], ['1/2', 100],
  ['1', 200], ['2', 450], ['3', 700], ['4', 1100], ['5', 1800],
  ['6', 2300], ['7', 2900], ['8', 3900], ['9', 5000], ['10', 5900],
  ['11', 7200], ['12', 8400], ['13', 10000], ['14', 11500], ['15', 13000],
  ['16', 15000], ['17', 18000], ['18', 20000], ['19', 22000], ['20', 25000],
  ['21', 33000], ['22', 41000], ['23', 50000], ['24', 62000], ['25', 75000],
  ['26', 90000], ['27', 105000], ['28', 120000], ['29', 135000], ['30', 155000],
];

const CR_XP_MAP = new Map(CR_XP);

export function crToXp(cr: string): number | null {
  return CR_XP_MAP.get(cr) ?? null;
}

export function crToNumber(cr: string): number {
  if (cr.includes('/')) {
    const [n, d] = cr.split('/').map(Number);
    return n / d;
  }
  return Number(cr);
}

export function partyBudget(party: PartyGroup[]): Budget {
  const total: Budget = { low: 0, moderate: 0, high: 0 };
  for (const { count, level } of party) {
    const row = XP_BUDGET[level];
    if (!row || count <= 0) continue;
    total.low += row[0] * count;
    total.moderate += row[1] * count;
    total.high += row[2] * count;
  }
  return total;
}

export interface EncounterRating {
  rating: Rating;
  /** Next difficulty tier up and the XP still needed to reach it. */
  toNext: { tier: Rating; xp: number } | null;
}

export function rateEncounter(totalXp: number, budget: Budget): EncounterRating {
  if (totalXp <= 0) return { rating: 'None', toNext: { tier: 'Low', xp: budget.low } };
  if (totalXp > budget.high) return { rating: 'Beyond High', toNext: null };
  if (totalXp >= budget.high) return { rating: 'High', toNext: { tier: 'Beyond High', xp: 1 } };
  if (totalXp >= budget.moderate)
    return { rating: 'Moderate', toNext: { tier: 'High', xp: budget.high - totalXp } };
  if (totalXp >= budget.low)
    return { rating: 'Low', toNext: { tier: 'Moderate', xp: budget.moderate - totalXp } };
  return { rating: 'Trivial', toNext: { tier: 'Low', xp: budget.low - totalXp } };
}

/** Highest CR whose XP value does not exceed the total: a "single monster equivalent". */
export function equivalentCr(totalXp: number): string | null {
  let best: string | null = null;
  for (const [cr, xp] of CR_XP) {
    if (xp <= totalXp) best = cr;
    else break;
  }
  return best;
}
