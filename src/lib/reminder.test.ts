import { describe, expect, it } from "vitest";
import { buildIcs, dueReminders, eatInDays, readyDate } from "./reminder";
import type { AnalysisRecord, AnalysisResult } from "./types";

function result(over: Partial<AnalysisResult> = {}): AnalysisResult {
  return {
    isRealDurian: true,
    realConfidence: 95,
    ripenessPercent: 50,
    ripenessLabel: "",
    daysToEat: "",
    suggestion: "",
    knockNote: "",
    summary: "",
    ...over,
  };
}

function rec(over: Partial<AnalysisRecord> = {}): AnalysisRecord {
  return {
    id: "r1",
    createdAt: new Date(2026, 10, 26, 15, 30).getTime(),
    photos: { stem: "", body: "", bottom: "" },
    result: result(),
    chat: [],
    ...over,
  };
}

describe("eatInDays", () => {
  it("uses the AI's value when present", () => {
    expect(eatInDays(result({ eatInDays: 3 }))).toBe(3);
  });
  it("falls back to ripeness bands for old records", () => {
    expect(eatInDays(result({ ripenessPercent: 45 }))).toBe(5);
    expect(eatInDays(result({ ripenessPercent: 70 }))).toBe(2);
    expect(eatInDays(result({ ripenessPercent: 85 }))).toBe(0);
  });
});

describe("readyDate", () => {
  it("is local midnight N days after the analysis day, across month end", () => {
    const d = readyDate(rec({ result: result({ eatInDays: 5 }) }));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 1, 0]);
  });
});

describe("dueReminders", () => {
  const now = new Date(2026, 10, 28, 8).getTime();
  it("returns undismissed reminders due by end of today", () => {
    const due = rec({ id: "due", reminder: { at: new Date(2026, 10, 28).getTime() } });
    const later = rec({ id: "later", reminder: { at: new Date(2026, 10, 29).getTime() } });
    const done = rec({ id: "done", reminder: { at: new Date(2026, 10, 27).getTime(), done: true } });
    const none = rec({ id: "none" });
    expect(dueReminders([due, later, done, none], now).map((r) => r.id)).toEqual(["due"]);
  });
});

describe("buildIcs", () => {
  it("builds an all-day event with escaped text and a 9am alarm", () => {
    const ics = buildIcs({
      uid: "abc",
      date: new Date(2026, 11, 1),
      title: "ทุเรียนพร้อมกิน; ลูกที่ 1",
      description: "สุก 80%, หอม",
      now: Date.UTC(2026, 10, 26, 8, 0, 0),
    });
    const lines = ics.split("\r\n");
    expect(lines).toContain("DTSTART;VALUE=DATE:20261201");
    expect(lines).toContain("DTEND;VALUE=DATE:20261202");
    expect(lines).toContain("DTSTAMP:20261126T080000Z");
    expect(lines).toContain("SUMMARY:ทุเรียนพร้อมกิน\\; ลูกที่ 1");
    expect(lines).toContain("DESCRIPTION:สุก 80%\\, หอม");
    expect(lines).toContain("TRIGGER:PT9H");
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines[lines.length - 1]).toBe("END:VCALENDAR");
  });
});
