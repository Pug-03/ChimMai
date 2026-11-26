import { readyDate } from "./reminder";
import type { AnalysisRecord, OutcomeVerdict } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Days past the predicted ready date before a fruit is expected to be overripe. */
const OVERRIPE_AFTER_DAYS = 3;

/** What the analysis implies the user should find if they cut it at `cutAt`. */
export function expectedVerdict(record: AnalysisRecord, cutAt: number): OutcomeVerdict {
  const ready = readyDate(record).getTime();
  if (cutAt < ready) return "unripe";
  if (record.result.ripenessPercent >= 90) return "overripe";
  if (cutAt >= ready + OVERRIPE_AFTER_DAYS * DAY_MS) return "overripe";
  return "perfect";
}

/** Did the AI's prediction match what the user found? */
export function outcomeMatched(record: AnalysisRecord): boolean | null {
  if (!record.outcome) return null;
  return expectedVerdict(record, record.outcome.at) === record.outcome.verdict;
}

/** How many reported outcomes the AI got right. */
export function outcomeAccuracy(history: AnalysisRecord[]): { rated: number; matched: number } {
  let rated = 0;
  let matched = 0;
  for (const r of history) {
    const m = outcomeMatched(r);
    if (m === null) continue;
    rated++;
    if (m) matched++;
  }
  return { rated, matched };
}
