import { describe, expect, it } from "vitest";
import { monthSummary } from "./monthly";
import type { AnalysisRecord } from "./types";

function rec(date: Date, p: number, lot?: string): AnalysisRecord {
  return {
    id: `${date.getTime()}-${p}`,
    createdAt: date.getTime(),
    lot,
    photos: { stem: "", body: "", bottom: "" },
    result: {
      isRealDurian: true,
      realConfidence: 95,
      ripenessPercent: p,
      ripenessLabel: "",
      daysToEat: "",
      suggestion: "",
      knockNote: "",
      summary: "",
    },
    chat: [],
  };
}

describe("monthSummary", () => {
  it("counts this month, last month and lots, across a year boundary", () => {
    const now = new Date(2027, 0, 15);
    const h = [
      rec(new Date(2027, 0, 1, 0, 0), 80, "A"),
      rec(new Date(2027, 0, 14), 50, "A"),
      rec(new Date(2027, 0, 14), 95, "B"),
      rec(new Date(2027, 0, 10), 60),
      rec(new Date(2026, 11, 31, 23, 59), 80),
      rec(new Date(2026, 11, 2), 80),
      rec(new Date(2026, 10, 30), 80),
    ];
    expect(monthSummary(h, now)).toEqual({
      total: 4,
      ready: 1,
      waiting: 2,
      overripe: 1,
      previous: 2,
      lots: 2,
    });
  });
});
