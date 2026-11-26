import { lotSummary, type LotSummary } from "./lots";
import type { AnalysisRecord } from "./types";

export interface MonthSummary extends LotSummary {
  /** Analyses in the previous calendar month, for comparison. */
  previous: number;
  /** Distinct merchant lots checked this month. */
  lots: number;
}

/** This calendar month's analyses (local time), split by ripeness band. */
export function monthSummary(history: AnalysisRecord[], now = new Date()): MonthSummary {
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
  const thisMonth = history.filter((r) => r.createdAt >= start);
  return {
    ...lotSummary(thisMonth, null),
    previous: history.filter((r) => r.createdAt >= prevStart && r.createdAt < start).length,
    lots: new Set(thisMonth.map((r) => r.lot).filter(Boolean)).size,
  };
}
