import { useEffect, useState } from 'react';
import {
  fetchRawBestiary,
  fetchSourceIndex,
  monsterKey,
  normaliseMonsters,
  type Monster,
} from '../lib/fiveTools';

export function useSourceIndex() {
  const [index, setIndex] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetchSourceIndex().then(setIndex, (e: Error) => setError(e.message));
  }, []);
  return { index, error };
}

export function useBestiary(sources: string[], index: Record<string, string>) {
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = sources.join(',');

  useEffect(() => {
    const files = sources.map((s) => index[s]).filter(Boolean);
    if (!files.length) {
      setMonsters([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all(files.map(fetchRawBestiary))
      .then((lists) => {
        if (cancelled) return;
        const lookup = new Map(lists.flat().map((m) => [monsterKey(m.name, m.source), m]));
        const all = lists.flatMap((l) => normaliseMonsters(l, lookup));
        const unique = [...new Map(all.map((m) => [m.id, m])).values()];
        unique.sort((a, b) => a.name.localeCompare(b.name));
        setMonsters(unique);
      })
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, index]);

  return { monsters, loading, error };
}
