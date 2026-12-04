import { useMemo, useState } from 'react';
import { fiveToolsUrl, type Monster } from '../lib/fiveTools';
import { CR_XP, crToNumber } from '../lib/rules2024';

interface Props {
  monsters: Monster[];
  loading: boolean;
  onAdd: (m: Monster) => void;
}

const MAX_RESULTS = 150;
const CRS = CR_XP.map(([cr]) => cr);

export function MonsterSearch({ monsters, loading, onAdd }: Props) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [minCr, setMinCr] = useState('0');
  const [maxCr, setMaxCr] = useState('30');

  const types = useMemo(() => [...new Set(monsters.map((m) => m.type))].sort(), [monsters]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const lo = crToNumber(minCr);
    const hi = crToNumber(maxCr);
    return monsters.filter(
      (m) =>
        (!q || m.name.toLowerCase().includes(q)) &&
        (!type || m.type === type) &&
        m.crNum >= lo &&
        m.crNum <= hi,
    );
  }, [monsters, query, type, minCr, maxCr]);

  return (
    <section className="card">
      <h2>Monsters {loading && <span className="muted">loading…</span>}</h2>
      <div className="filters">
        <input
          type="search"
          placeholder="Search monsters…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Creature type">
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label>
          CR
          <select value={minCr} onChange={(e) => setMinCr(e.target.value)} aria-label="Minimum CR">
            {CRS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          –
          <select value={maxCr} onChange={(e) => setMaxCr(e.target.value)} aria-label="Maximum CR">
            {CRS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted small">
        {results.length} match{results.length === 1 ? '' : 'es'}
        {results.length > MAX_RESULTS && ` (showing first ${MAX_RESULTS})`}
      </p>
      <ul className="list">
        {results.slice(0, MAX_RESULTS).map((m) => (
          <li key={m.id}>
            <button className="add" onClick={() => onAdd(m)} aria-label={`Add ${m.name}`}>
              +
            </button>
            <a href={fiveToolsUrl(m)} target="_blank" rel="noreferrer">
              {m.name}
            </a>
            <span className="muted small">
              {m.size} {m.type} · {m.source}
            </span>
            <span className="cr">CR {m.cr}</span>
            <span className="xp">{m.xp.toLocaleString()} XP</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
