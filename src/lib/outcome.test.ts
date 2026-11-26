import { describe, expect, it } from "vitest";
import { expectedVerdict, outcomeAccuracy, outcomeMatched } from "./outcome";
import type { AnalysisRecord, AnalysisResult } from "./types";

const DAY = 24 * 60 * 60 * 1000;
const created = new Date(2026, 10, 26, 10).getTime();
const ready = new Date(2026, 10, 28).getTime(); // eatInDays 2 → 28 Nov 00:00

function rec(over: Partial<AnalysisRecord> = {}, res: Partial<AnalysisResult> = {}): AnalysisRecord {
  return {
    id: "r",
    createdAt: created,
    photos: { stem: "", body: "", bottom: "" },
    result: {
      isRealDurian: true,
      realConfidence: 95,
      ripenessPercent: 70,
      ripenessLabel: "",
      daysToEat: "",
      eatInDays: 2,
      suggestion: "",
      knockNote: "",
      summary: "",
      ...res,
    },
    chat: [],
    ...over,
  };
}

describe("expectedVerdict", () => {
  it("is unripe before the ready date", () => {
    expect(expectedVerdict(rec(), ready - 1)).toBe("unripe");
  });
  it("is perfect from the ready date until 3 days after", () => {
    expect(expectedVerdict(rec(), ready)).toBe("perfect");
    expect(expectedVerdict(rec(), ready + 3 * DAY - 1)).toBe("perfect");
  });
  it("is overripe 3+ days late, or when the AI already said 90%+", () => {
    expect(expectedVerdict(rec(), ready + 3 * DAY)).toBe("overripe");
    expect(expectedVerdict(rec({}, { ripenessPercent: 92, eatInDays: 0 }), created)).toBe("overripe");
  });
});

describe("outcomeAccuracy", () => {
  it("counts only records with an outcome", () => {
    const right = rec({ outcome: { verdict: "perfect", at: ready + DAY } });
    const wrong = rec({ outcome: { verdict: "overripe", at: ready + DAY } });
    const none = rec();
    expect(outcomeMatched(none)).toBeNull();
    expect(outcomeAccuracy([right, wrong, none])).toEqual({ rated: 2, matched: 1 });
  });
});
