import { equivalentCr, rateEncounter, type Budget } from '../lib/rules2024';

interface Props {
  totalXp: number;
  budget: Budget;
  partySize: number;
  monsterCount: number;
}

export function ResultPanel({ totalXp, budget, partySize, monsterCount }: Props) {
  const { rating, toNext } = rateEncounter(totalXp, budget);
  const eqCr = equivalentCr(totalXp);
  const scale = Math.max(budget.high * 1.25, totalXp, 1);
  const pct = (n: number) => `${Math.min(100, (n / scale) * 100)}%`;

  return (
    <section className="card result">
      <div className={`badge ${rating.replace(' ', '-').toLowerCase()}`} data-testid="rating">
        {rating}
      </div>
      <div className="stats">
        <div>
          <b data-testid="total-xp">{totalXp.toLocaleString()}</b>
          <span>total XP</span>
        </div>
        <div>
          <b data-testid="eq-cr">{eqCr ?? '—'}</b>
          <span>equivalent CR</span>
        </div>
        <div>
          <b>{partySize ? Math.round(totalXp / partySize).toLocaleString() : 0}</b>
          <span>XP / character</span>
        </div>
        <div>
          <b>{monsterCount}</b>
          <span>monsters</span>
        </div>
      </div>

      <div className="bar">
        <div className="fill" style={{ width: pct(totalXp) }} />
        {(['low', 'moderate', 'high'] as const).map((k) => (
          <div key={k} className={`mark ${k}`} style={{ left: pct(budget[k]) }} title={k} />
        ))}
      </div>

      <table>
        <tbody>
          {(['low', 'moderate', 'high'] as const).map((k) => (
            <tr key={k} className={totalXp >= budget[k] ? 'met' : ''}>
              <td className="cap">{k}</td>
              <td>{budget[k].toLocaleString()} XP</td>
            </tr>
          ))}
        </tbody>
      </table>
      {toNext && rating !== 'High' && (
        <p className="muted small">
          {toNext.xp.toLocaleString()} more XP to reach {toNext.tier}.
        </p>
      )}
      <p className="muted small">
        Equivalent CR is the highest single-monster CR whose XP fits the encounter total. The 2024 rules
        rate encounters by XP budget, not by a combined CR.
      </p>
    </section>
  );
}
