import { describe, expect, it } from "vitest";
import { certificateContent, resultCode } from "./certificate";
import type { AnalysisRecord, User } from "./types";

const t = (key: string, opts?: Record<string, unknown>) =>
  opts ? `${key}:${JSON.stringify(opts)}` : key;

const record: AnalysisRecord = {
  id: "1764123456789-abc123",
  createdAt: new Date(2026, 10, 26, 10).getTime(),
  photos: { stem: "", body: "", bottom: "" },
  result: {
    isRealDurian: true,
    realConfidence: 96,
    ripenessPercent: 82,
    ripenessLabel: "สุกพอดี",
    daysToEat: "",
    eatInDays: 2,
    suggestion: "",
    knockNote: "",
    summary: "",
  },
  chat: [],
};

const merchant: User = {
  role: "middleman",
  firstName: "สมชาย",
  shopName: "ร้านลุงสมชาย",
  phone: "0898765432",
  plan: "month1_small",
  createdAt: 0,
};

describe("resultCode", () => {
  it("is a stable 6-char code", () => {
    expect(resultCode(record.id)).toMatch(/^[0-9A-Z]{6}$/);
    expect(resultCode(record.id)).toBe(resultCode(record.id));
    expect(resultCode(record.id)).not.toBe(resultCode(record.id + "x"));
  });
});

describe("certificateContent", () => {
  it("includes ripeness, authenticity, ready date and shop contact for merchants", () => {
    const c = certificateContent(record, merchant, t, "th-TH", record.createdAt);
    expect(c.label).toBe("สุกพอดี");
    expect(c.ripeness).toContain('"percent":82');
    expect(c.lines[0]).toContain('"pct":96');
    expect(c.lines[1]).toMatch(/^certificate\.readyOn:/);
    expect(c.lines).toContain('certificate.shop:{"name":"ร้านลุงสมชาย"}');
    expect(c.lines).toContain('certificate.phone:{"phone":"0898765432"}');
  });
  it("omits shop lines for consumers and says ready now once the date passes", () => {
    const consumer: User = { role: "consumer", firstName: "ป้า", phone: "081", plan: "consumer", createdAt: 0 };
    const later = record.createdAt + 5 * 86400000;
    const c = certificateContent(record, consumer, t, "th-TH", later);
    expect(c.lines).toHaveLength(3);
    expect(c.lines[1]).toBe("certificate.readyNow");
  });
  it("adds the variety line when one was picked", () => {
    const c = certificateContent({ ...record, variety: "monthong" }, null, t, "th-TH", record.createdAt);
    expect(c.lines[1]).toBe('variety.cert:{"name":"variety.monthong.name"}');
  });
});
