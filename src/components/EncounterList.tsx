import { fiveToolsUrl, type Monster } from '../lib/fiveTools';

export interface EncounterEntry {
  monster: Monster;
  count: number;
  lair: boolean;
}

export const entryXp = (e: EncounterEntry) =>
  (e.lair && e.monster.xpLair ? e.monster.xpLair : e.monster.xp) * e.count;

interface Props {
  entries: EncounterEntry[];
  onChange: (entries: EncounterEntry[]) => void;
}

export function EncounterList({ entries, onChange }: Props) {
  const update = (id: string, patch: Partial<EncounterEntry>) =>
    onChange(
      entries
        .map((e) => (e.monster.id === id ? { ...e, ...patch } : e))
        .filter((e) => e.count > 0),
    );

  return (
    <section className="card">
      <h2>
        Encounter
        {entries.length > 0 && (
          <button className="ghost right" onClick={() => onChange([])}>
            Clear
          </button>
        )}
      </h2>
      {entries.length === 0 && <p className="muted">Add monsters from the list.</p>}
      <ul className="list">
        {entries.map((e) => (
          <li key={e.monster.id}>
            <span className="qty">
              <button onClick={() => update(e.monster.id, { count: e.count - 1 })} aria-label="Fewer">
                −
              </button>
              <b>{e.count}</b>
              <button onClick={() => update(e.monster.id, { count: e.count + 1 })} aria-label="More">
                +
              </button>
            </span>
            <a href={fiveToolsUrl(e.monster)} target="_blank" rel="noreferrer">
              {e.monster.name}
            </a>
            <span className="cr">CR {e.monster.cr}</span>
            {e.monster.xpLair !== undefined && (
              <label className="small" title={`${e.monster.xpLair.toLocaleString()} XP in lair`}>
                <input
                  type="checkbox"
                  checked={e.lair}
                  onChange={(ev) => update(e.monster.id, { lair: ev.target.checked })}
                />{' '}
                lair
              </label>
            )}
            <span className="xp">{entryXp(e).toLocaleString()} XP</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
