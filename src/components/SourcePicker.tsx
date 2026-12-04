import { useState } from 'react';

interface Props {
  index: Record<string, string>;
  selected: string[];
  onChange: (sources: string[]) => void;
}

export function SourcePicker({ index, selected, onChange }: Props) {
  const [filter, setFilter] = useState('');
  const sources = Object.keys(index)
    .filter((s) => s.toLowerCase().includes(filter.toLowerCase()))
    .sort();
  const toggle = (s: string) =>
    onChange(selected.includes(s) ? selected.filter((x) => x !== s) : [...selected, s]);

  return (
    <details className="card">
      <summary>
        <h2>Sources</h2> <span className="muted">{selected.join(', ') || 'none'}</span>
      </summary>
      <input placeholder="Filter sources…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="sources">
        {sources.map((s) => (
          <label key={s}>
            <input type="checkbox" checked={selected.includes(s)} onChange={() => toggle(s)} /> {s}
          </label>
        ))}
      </div>
      <p className="muted small">XMM = 2024 Monster Manual, MM = 2014 Monster Manual. Abbreviations follow 5e.tools.</p>
    </details>
  );
}
