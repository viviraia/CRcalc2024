import { useEffect, useMemo, useState } from 'react';
import { EncounterList, entryXp, type EncounterEntry } from './components/EncounterList';
import { MonsterSearch } from './components/MonsterSearch';
import { PartyEditor } from './components/PartyEditor';
import { ResultPanel } from './components/ResultPanel';
import { SourcePicker } from './components/SourcePicker';
import { useBestiary, useSourceIndex } from './hooks/useBestiary';
import { DEFAULT_SOURCE, FIVETOOLS_URL, type Monster } from './lib/fiveTools';
import { partyBudget, type PartyGroup } from './lib/rules2024';

function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue] as const;
}

export default function App() {
  const [party, setParty] = usePersisted<PartyGroup[]>('crcalc.party', [{ count: 4, level: 1 }]);
  const [sources, setSources] = usePersisted<string[]>('crcalc.sources', [DEFAULT_SOURCE]);
  const [entries, setEntries] = usePersisted<EncounterEntry[]>('crcalc.encounter', []);

  const { index, error: indexError } = useSourceIndex();
  const { monsters, loading, error } = useBestiary(sources, index);

  const budget = useMemo(() => partyBudget(party), [party]);
  const totalXp = entries.reduce((sum, e) => sum + entryXp(e), 0);
  const partySize = party.reduce((n, g) => n + g.count, 0);
  const monsterCount = entries.reduce((n, e) => n + e.count, 0);

  const add = (m: Monster) =>
    setEntries((prev) =>
      prev.some((e) => e.monster.id === m.id)
        ? prev.map((e) => (e.monster.id === m.id ? { ...e, count: e.count + 1 } : e))
        : [...prev, { monster: m, count: 1, lair: false }],
    );

  return (
    <div className="app">
      <header>
        <h1>D&amp;D 2024 Encounter Calculator</h1>
        <p className="muted">
          Rates combat encounters with the 2024 Dungeon Master&apos;s Guide XP budgets. Monster data from{' '}
          <a href={FIVETOOLS_URL} target="_blank" rel="noreferrer">
            {new URL(FIVETOOLS_URL).host}
          </a>
          .
        </p>
      </header>
      {(indexError || error) && <p className="error">Could not load monster data: {indexError ?? error}</p>}
      <main>
        <div className="col">
          <PartyEditor party={party} onChange={setParty} />
          <SourcePicker index={index} selected={sources} onChange={setSources} />
          <MonsterSearch monsters={monsters} loading={loading} onAdd={add} />
        </div>
        <div className="col sticky">
          <ResultPanel totalXp={totalXp} budget={budget} partySize={partySize} monsterCount={monsterCount} />
          <EncounterList entries={entries} onChange={setEntries} />
        </div>
      </main>
    </div>
  );
}
