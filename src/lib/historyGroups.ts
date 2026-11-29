import type { AnalysisRecord } from "./types";

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export interface DayGroup {
  /** Local midnight of the day these checks were made. */
  day: number;
  /** "today" / "yesterday" for the two most recent days, otherwise null (show the date). */
  relative: "today" | "yesterday" | null;
  items: AnalysisRecord[];
}

/** Split history (newest first) into one group per calendar day. */
export function groupByDay(records: AnalysisRecord[], now = Date.now()): DayGroup[] {
  const today = startOfDay(now);
  const yesterday = startOfDay(today - 1);
  const groups: DayGroup[] = [];
  for (const r of [...records].sort((a, b) => b.createdAt - a.createdAt)) {
    const day = startOfDay(r.createdAt);
    let g = groups[groups.length - 1];
    if (!g || g.day !== day) {
      g = { day, relative: day === today ? "today" : day === yesterday ? "yesterday" : null, items: [] };
      groups.push(g);
    }
    g.items.push(r);
  }
  return groups;
}
