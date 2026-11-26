import type { AnalysisRecord } from "./types";

const ACTIVE_LOT_KEY = "duriansense.activeLot";

/** The lot new analyses are filed under (merchants only), or null. */
export function loadActiveLot(): string | null {
  try {
    return localStorage.getItem(ACTIVE_LOT_KEY);
  } catch {
    return null;
  }
}

export function saveActiveLot(name: string | null) {
  try {
    if (name) localStorage.setItem(ACTIVE_LOT_KEY, name);
    else localStorage.removeItem(ACTIVE_LOT_KEY);
  } catch {
    /* best-effort */
  }
}

export interface LotSummary {
  total: number;
  /** Not ready yet (< 75%) — hold before selling as ready-to-eat. */
  waiting: number;
  /** Ready to sell / eat (75–89%). */
  ready: number;
  /** Overripe (90%+) — sell today or process. */
  overripe: number;
}

/** Ripeness split for every fruit in `lot` (or all fruit when lot is null). */
export function lotSummary(history: AnalysisRecord[], lot: string | null): LotSummary {
  const s: LotSummary = { total: 0, waiting: 0, ready: 0, overripe: 0 };
  for (const r of history) {
    if (lot !== null && r.lot !== lot) continue;
    s.total++;
    const p = r.result.ripenessPercent;
    if (p >= 90) s.overripe++;
    else if (p >= 75) s.ready++;
    else s.waiting++;
  }
  return s;
}

/** Distinct lot names, most recently used first. */
export function lotNames(history: AnalysisRecord[]): string[] {
  const seen = new Map<string, number>();
  for (const r of history) {
    if (r.lot && (seen.get(r.lot) ?? 0) < r.createdAt) seen.set(r.lot, r.createdAt);
  }
  return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

/** Default name for a new lot, e.g. "26/11 #2" when one lot already exists today. */
export function defaultLotName(existing: string[], now = new Date()): string {
  const base = `${now.getDate()}/${now.getMonth() + 1}`;
  if (!existing.includes(base)) return base;
  let n = 2;
  while (existing.includes(`${base} #${n}`)) n++;
  return `${base} #${n}`;
}
