import { describe, expect, it, vi, afterEach } from "vitest";
import { scansThisWeek } from "./storage";
import type { AnalysisRecord } from "./types";

function rec(createdAt: number): AnalysisRecord {
  return {
    id: String(createdAt),
    createdAt,
    photos: { stem: "", body: "", bottom: "" },
    result: {
      isRealDurian: true,
      realConfidence: 95,
      ripenessPercent: 80,
      ripenessLabel: "",
      daysToEat: "",
      suggestion: "",
      knockNote: "",
      summary: "",
    },
    chat: [],
  };
}

describe("scansThisWeek", () => {
  afterEach(() => vi.useRealTimers());

  it("counts only scans since Monday 00:00", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 26, 10)); // Thu 26 Nov 2026
    const monday = new Date(2026, 10, 23, 0, 0).getTime();
    const sunday = new Date(2026, 10, 22, 23, 59).getTime();
    expect(scansThisWeek([rec(monday), rec(sunday), rec(Date.now())])).toBe(2);
  });
});
