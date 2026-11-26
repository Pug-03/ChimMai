import { describe, expect, it } from "vitest";
import { addPending, loadPending, removePending, type PendingAnalysis } from "./pending";

function memory() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

const item = (id: string): PendingAnalysis => ({
  id,
  createdAt: 1,
  photos: { stem: "s", body: "b", bottom: "o" },
  audio: "a",
  variety: null,
  lot: null,
});

describe("pending queue", () => {
  it("adds, lists in order and removes", () => {
    const kv = memory();
    expect(loadPending(kv)).toEqual([]);
    expect(addPending(item("1"), kv)).toBe(true);
    addPending(item("2"), kv);
    expect(loadPending(kv).map((p) => p.id)).toEqual(["1", "2"]);
    removePending("1", kv);
    expect(loadPending(kv).map((p) => p.id)).toEqual(["2"]);
  });
  it("reports failure when storage is full", () => {
    const kv = { getItem: () => null, setItem: () => { throw new Error("QuotaExceeded"); } };
    expect(addPending(item("1"), kv)).toBe(false);
  });
  it("survives corrupt data", () => {
    const kv = memory();
    kv.setItem("duriansense.pending", "{not json");
    expect(loadPending(kv)).toEqual([]);
  });
});
