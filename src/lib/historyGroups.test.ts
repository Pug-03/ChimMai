import { describe, expect, it } from "vitest";
import { groupByDay } from "./historyGroups";
import type { AnalysisRecord } from "./types";

const rec = (id: string, createdAt: number) =>
  ({ id, createdAt, photos: { stem: "", body: "", bottom: "" }, result: {}, chat: [] }) as unknown as AnalysisRecord;

describe("groupByDay", () => {
  const now = new Date(2026, 10, 29, 15).getTime();

  it("labels today and yesterday, dates the rest, newest first", () => {
    const groups = groupByDay(
      [
        rec("old", new Date(2026, 10, 20, 9).getTime()),
        rec("t1", new Date(2026, 10, 29, 8).getTime()),
        rec("y1", new Date(2026, 10, 28, 22).getTime()),
        rec("t2", new Date(2026, 10, 29, 14).getTime()),
      ],
      now,
    );
    expect(groups.map((g) => g.relative)).toEqual(["today", "yesterday", null]);
    expect(groups[0].items.map((r) => r.id)).toEqual(["t2", "t1"]);
    expect(groups[2].items.map((r) => r.id)).toEqual(["old"]);
  });

  it("returns nothing for an empty history", () => {
    expect(groupByDay([], now)).toEqual([]);
  });
});
