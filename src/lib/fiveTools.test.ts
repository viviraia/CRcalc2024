import { describe, expect, it } from 'vitest';
import { fiveToolsUrl, monsterKey, normaliseMonsters } from './fiveTools';

const raw = [
  { name: 'Goblin Warrior', source: 'XMM', cr: '1/4', type: 'fey', size: ['S'] },
  { name: 'Aboleth', source: 'XMM', cr: { cr: '10', xpLair: 7200 }, type: 'aberration', size: ['L'] },
  { name: 'Shrieker Fungus', source: 'XMM', cr: { cr: '0', xp: 0 }, type: 'plant', size: ['M'] },
  { name: 'Red Dragon', source: 'XMM', cr: '17', type: { type: 'dragon', tags: ['chromatic'] }, size: ['H'] },
  { name: 'Goblin Boss Variant', source: 'XYZ', _copy: { name: 'Goblin Warrior', source: 'XMM' } },
  { name: 'Summon Thing', source: 'XMM', type: 'construct' },
  { name: 'Mystery', source: 'XMM', cr: 'Unknown' },
];

describe('normaliseMonsters', () => {
  const out = normaliseMonsters(raw);
  const byName = Object.fromEntries(out.map((m) => [m.name, m]));

  it('parses string and object CRs', () => {
    expect(byName['Goblin Warrior']).toMatchObject({ cr: '1/4', crNum: 0.25, xp: 50, type: 'fey', size: 'Small' });
    expect(byName['Aboleth']).toMatchObject({ cr: '10', xp: 5900, xpLair: 7200 });
  });
  it('honours explicit xp overrides', () => {
    expect(byName['Shrieker Fungus'].xp).toBe(0);
  });
  it('reads nested type objects', () => {
    expect(byName['Red Dragon'].type).toBe('dragon');
  });
  it('resolves _copy entries', () => {
    expect(byName['Goblin Boss Variant']).toMatchObject({ cr: '1/4', xp: 50, source: 'XYZ' });
  });
  it('skips monsters without a usable CR', () => {
    expect(byName['Summon Thing']).toBeUndefined();
    expect(byName['Mystery']).toBeUndefined();
  });
});

describe('helpers', () => {
  it('builds keys and links', () => {
    expect(monsterKey('Goblin Warrior', 'XMM')).toBe('goblin warrior|xmm');
    expect(fiveToolsUrl({ name: 'Goblin Warrior', source: 'XMM' })).toBe(
      'https://5e.tools/bestiary.html#goblin%20warrior_xmm',
    );
  });
});
