import { crToNumber, crToXp } from './rules2024';

// Configured at build time (see .env.example / GitHub Actions secrets).
const env = import.meta.env;
const trimSlash = (s: string) => s.replace(/\/+$/, '');
const SITE_URL = env.VITE_FIVETOOLS_URL ? trimSlash(env.VITE_FIVETOOLS_URL) : '';

/** Site used for monster links. */
export const FIVETOOLS_URL = SITE_URL || 'https://5e.tools';
// Without a configured site, fall back to the public GitHub mirror (5e.tools itself blocks CORS).
export const DATA_BASE = SITE_URL
  ? `${SITE_URL}/data`
  : 'https://raw.githubusercontent.com/5etools-mirror-3/5etools-src/main/data';

const AUTH_HEADERS: HeadersInit | undefined =
  SITE_URL && env.VITE_FIVETOOLS_USERNAME
    ? { Authorization: `Basic ${btoa(`${env.VITE_FIVETOOLS_USERNAME}:${env.VITE_FIVETOOLS_PASSWORD ?? ''}`)}` }
    : undefined;
export const DEFAULT_SOURCE = 'XMM'; // 2024 Monster Manual

export interface Monster {
  id: string;
  name: string;
  source: string;
  cr: string;
  crNum: number;
  xp: number;
  xpLair?: number;
  type: string;
  size: string;
}

type RawCr = string | { cr: string; xp?: number; xpLair?: number; lair?: string; coven?: string };
interface RawMonster {
  name: string;
  source: string;
  cr?: RawCr;
  type?: unknown;
  size?: string[];
  _copy?: { name: string; source: string };
}

const SIZES: Record<string, string> = {
  T: 'Tiny', S: 'Small', M: 'Medium', L: 'Large', H: 'Huge', G: 'Gargantuan',
};

function typeName(t: unknown): string {
  if (typeof t === 'string') return t;
  if (t && typeof t === 'object') {
    const inner = (t as { type?: unknown }).type;
    if (typeof inner === 'string') return inner;
    const choose = (inner as { choose?: string[] } | undefined)?.choose;
    if (Array.isArray(choose)) return choose.join('/');
  }
  return 'unknown';
}

export function monsterKey(name: string, source: string): string {
  return `${name}|${source}`.toLowerCase();
}

/**
 * Normalise raw 5etools bestiary entries. `_copy` entries inherit missing fields from
 * their base, which is looked up in this file first and then in `lookup` (other sources).
 */
export function normaliseMonsters(
  raw: RawMonster[],
  lookup: Map<string, RawMonster> = new Map(),
): Monster[] {
  const local = new Map(raw.map((m) => [monsterKey(m.name, m.source), m]));
  const resolve = (m: RawMonster, depth = 0): RawMonster => {
    if (!m._copy || depth > 5) return m;
    const key = monsterKey(m._copy.name, m._copy.source);
    const base = local.get(key) ?? lookup.get(key);
    if (!base) return m;
    const r = resolve(base, depth + 1);
    return { ...m, cr: m.cr ?? r.cr, type: m.type ?? r.type, size: m.size ?? r.size };
  };

  const out: Monster[] = [];
  for (const entry of raw) {
    const m = resolve(entry);
    if (m.cr === undefined) continue;
    const crObj = typeof m.cr === 'string' ? { cr: m.cr } : m.cr;
    const xp = crObj.xp ?? crToXp(crObj.cr);
    if (xp === null || xp === undefined) continue;
    out.push({
      id: monsterKey(m.name, m.source),
      name: m.name,
      source: m.source,
      cr: crObj.cr,
      crNum: crToNumber(crObj.cr),
      xp,
      xpLair: crObj.xpLair,
      type: typeName(m.type),
      size: (m.size ?? []).map((s) => SIZES[s] ?? s).join('/'),
    });
  }
  return out;
}

export function fiveToolsUrl(m: Pick<Monster, 'name' | 'source'>): string {
  return `${FIVETOOLS_URL}/bestiary.html#${encodeURIComponent(`${m.name}_${m.source}`.toLowerCase())}`;
}

const cache = new Map<string, Promise<unknown>>();
function getJson<T>(path: string): Promise<T> {
  if (!cache.has(path)) {
    const p = fetch(`${DATA_BASE}/${path}`, { headers: AUTH_HEADERS }).then((r) => {
      if (!r.ok) throw new Error(`Failed to load ${path}: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return cache.get(path) as Promise<T>;
}

/** Map of source abbreviation -> bestiary file name. */
export function fetchSourceIndex(): Promise<Record<string, string>> {
  return getJson('bestiary/index.json');
}

export async function fetchRawBestiary(file: string): Promise<RawMonster[]> {
  const data = await getJson<{ monster?: RawMonster[] }>(`bestiary/${file}`);
  return data.monster ?? [];
}
