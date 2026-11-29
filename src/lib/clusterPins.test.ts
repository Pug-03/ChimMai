import { describe, expect, it } from "vitest";
import { clusterPins } from "./clusterPins";

describe("clusterPins", () => {
  it("merges pins closer than the radius and keeps far ones apart", () => {
    const c = clusterPins(
      [
        { x: 0, y: 0, item: "a" },
        { x: 10, y: 10, item: "b" },
        { x: 200, y: 0, item: "c" },
      ],
      44,
    );
    expect(c.map((g) => g.items)).toEqual([["a", "b"], ["c"]]);
    expect(c[0].x).toBe(5);
  });
});
