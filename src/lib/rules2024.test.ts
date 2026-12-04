import { describe, expect, it } from 'vitest';
import { crToXp, crToNumber, equivalentCr, partyBudget, rateEncounter } from './rules2024';

describe('crToXp', () => {
  it('handles fractions and integers', () => {
    expect(crToXp('0')).toBe(10);
    expect(crToXp('1/8')).toBe(25);
    expect(crToXp('1/4')).toBe(50);
    expect(crToXp('1/2')).toBe(100);
    expect(crToXp('5')).toBe(1800);
    expect(crToXp('30')).toBe(155000);
  });
  it('returns null for unknown CR', () => {
    expect(crToXp('Unknown')).toBeNull();
  });
  it('converts CR to number', () => {
    expect(crToNumber('1/4')).toBe(0.25);
    expect(crToNumber('12')).toBe(12);
  });
});

describe('partyBudget', () => {
  it('multiplies per-character budget by party size', () => {
    expect(partyBudget([{ count: 4, level: 5 }])).toEqual({ low: 2000, moderate: 3000, high: 4400 });
  });
  it('sums mixed-level parties', () => {
    expect(partyBudget([{ count: 2, level: 1 }, { count: 1, level: 20 }])).toEqual({
      low: 100 + 6400,
      moderate: 150 + 13200,
      high: 200 + 22000,
    });
  });
});

describe('rateEncounter', () => {
  const b = { low: 2000, moderate: 3000, high: 4400 };
  it('rates by thresholds', () => {
    expect(rateEncounter(0, b).rating).toBe('None');
    expect(rateEncounter(1000, b).rating).toBe('Trivial');
    expect(rateEncounter(2000, b).rating).toBe('Low');
    expect(rateEncounter(2999, b).rating).toBe('Low');
    expect(rateEncounter(3000, b).rating).toBe('Moderate');
    expect(rateEncounter(4400, b).rating).toBe('High');
    expect(rateEncounter(4401, b).rating).toBe('Beyond High');
  });
  it('reports XP needed to the next tier', () => {
    expect(rateEncounter(2500, b).toNext).toEqual({ tier: 'Moderate', xp: 500 });
    expect(rateEncounter(5000, b).toNext).toBeNull();
  });
});

describe('equivalentCr', () => {
  it('finds the highest CR whose XP fits the total', () => {
    expect(equivalentCr(0)).toBeNull();
    expect(equivalentCr(200)).toBe('1');
    expect(equivalentCr(1799)).toBe('4');
    expect(equivalentCr(1800)).toBe('5');
    expect(equivalentCr(1_000_000)).toBe('30');
  });
});
