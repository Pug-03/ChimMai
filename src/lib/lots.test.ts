import { describe, expect, it } from "vitest";
import { defaultLotName, lotNames, lotSummary } from "./lots";
import type { AnalysisRecord } from "./types";

function rec(p: number, lot?: string, createdAt = 0): AnalysisRecord {
  return {
    id: `${p}-${lot}-${createdAt}`,
    createdAt,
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

describe("lotSummary", () => {
  const h = [rec(50, "A"), rec(74, "A"), rec(75, "A"), rec(89, "A"), rec(90, "A"), rec(80, "B"), rec(60)];
  it("splits one lot by ripeness band", () => {
    expect(lotSummary(h, "A")).toEqual({ total: 5, waiting: 2, ready: 2, overripe: 1 });
  });
  it("covers everything when lot is null", () => {
    expect(lotSummary(h, null).total).toBe(7);
  });
});

describe("lotNames", () => {
  it("lists distinct lots, most recent first", () => {
    expect(lotNames([rec(50, "old", 1), rec(50, "new", 5), rec(50, "old", 2), rec(50)])).toEqual(["new", "old"]);
  });
});

describe("defaultLotName", () => {
  const day = new Date(2026, 10, 26);
  it("uses the date, numbering repeats", () => {
    expect(defaultLotName([], day)).toBe("26/11");
    expect(defaultLotName(["26/11"], day)).toBe("26/11 #2");
    expect(defaultLotName(["26/11", "26/11 #2"], day)).toBe("26/11 #3");
  });
});
