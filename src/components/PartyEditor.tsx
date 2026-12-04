import type { PartyGroup } from '../lib/rules2024';

interface Props {
  party: PartyGroup[];
  onChange: (party: PartyGroup[]) => void;
}

const LEVELS = Array.from({ length: 20 }, (_, i) => i + 1);

export function PartyEditor({ party, onChange }: Props) {
  const update = (i: number, patch: Partial<PartyGroup>) =>
    onChange(party.map((g, j) => (j === i ? { ...g, ...patch } : g)));

  return (
    <section className="card">
      <h2>Party</h2>
      {party.map((g, i) => (
        <div className="row" key={i}>
          <input
            type="number"
            min={1}
            max={12}
            value={g.count}
            aria-label="Number of characters"
            onChange={(e) => update(i, { count: Math.max(1, Number(e.target.value) || 1) })}
          />
          <span>× level</span>
          <select
            value={g.level}
            aria-label="Character level"
            onChange={(e) => update(i, { level: Number(e.target.value) })}
          >
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          {party.length > 1 && (
            <button className="ghost" onClick={() => onChange(party.filter((_, j) => j !== i))}>
              ✕
            </button>
          )}
        </div>
      ))}
      <button className="ghost" onClick={() => onChange([...party, { count: 1, level: party.at(-1)?.level ?? 1 }])}>
        + Add level group
      </button>
    </section>
  );
}
