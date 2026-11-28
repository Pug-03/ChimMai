import type { AnalysisResult } from "./types";
import i18n from "../i18n";

/** Ripeness bands; the human-readable text comes from the i18n `ai.*` keys
 *  so analysis output follows the language selected at analysis time. */
const PROFILES: { id: string; range: [number, number]; eatInDays: number }[] = [
  { id: "young", range: [40, 60], eatInDays: 5 },
  { id: "nearRipe", range: [60, 75], eatInDays: 2 },
  { id: "justRipe", range: [75, 90], eatInDays: 0 },
  { id: "overRipe", range: [90, 98], eatInDays: 0 },
];

function rand(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min));
}

/** Offline mock analysis: a random ripeness band with localized copy. */
export function analyzeDurian(): AnalysisResult {
  const profile = PROFILES[Math.floor(Math.random() * PROFILES.length)];
  const p = rand(profile.range[0], profile.range[1]);
  const base = `ai.${profile.id}`;
  return {
    // Mock fallback always treats the subject as a genuine durian.
    isRealDurian: true,
    realConfidence: rand(90, 98),
    ripenessPercent: p,
    ripenessLabel: i18n.t(`${base}.label`),
    daysToEat: i18n.t(`${base}.daysToEat`),
    eatInDays: profile.eatInDays,
    knockNote: i18n.t(`${base}.knockNote`),
    suggestion: i18n.t(`${base}.suggestion`),
    summary: i18n.t(`${base}.summary`, { p }),
  };
}

/** Tailwind background class for a ripeness status dot — its own
 *  green→amber→orange→red scale, independent of the brand palette. */
/** Same bands as ripenessDotClass, as raw colours (canvas, SVG). */
export function ripenessHex(p: number): string {
  if (p < 60) return "#16a34a";
  if (p < 75) return "#fbbf24";
  if (p < 90) return "#f97316";
  return "#ef4444";
}

export function ripenessDotClass(p: number): string {
  if (p < 60) return "bg-green-600";
  if (p < 75) return "bg-amber-400";
  if (p < 90) return "bg-orange-500";
  return "bg-red-500";
}

/** Opening chat message — conversational only; the structured facts
 *  (ripeness, knock, timing, advice) are rendered as an icon card. */
export function formatAnalysisMessage(r: AnalysisResult): string {
  return [r.summary, ``, i18n.t("ai.openingSuffix")].join("\n");
}

// Keyword matching stays in Thai (the language follow-up questions are most
// likely typed in); unmatched questions fall back to a localized summary.
const FOLLOW_UPS: { keywords: string[]; reply: (r: AnalysisResult) => string }[] = [
  {
    keywords: ["ราคา", "ขาย", "กี่บาท", "ตั้งราคา"],
    reply: (r) =>
      r.ripenessPercent >= 75 ? i18n.t("ai.priceHigh") : i18n.t("ai.priceLow"),
  },
  {
    keywords: ["เก็บ", "บ่ม", "รักษา", "ตู้เย็น", "กี่วัน"],
    reply: (r) =>
      r.ripenessPercent >= 90 ? i18n.t("ai.storeHigh") : i18n.t("ai.storeLow"),
  },
  {
    keywords: ["ข้าวเหนียว", "ทำอะไร", "เมนู", "แปรรูป", "กวน", "สมูทตี้"],
    reply: (r) =>
      r.ripenessPercent >= 85 ? i18n.t("ai.menuHigh") : i18n.t("ai.menuLow"),
  },
  {
    keywords: ["พันธุ์", "หมอนทอง", "ชะนี", "ก้านยาว", "กระดุม"],
    reply: () => i18n.t("ai.variety"),
  },
  {
    keywords: ["เคาะ", "เสียง", "ฟัง"],
    reply: (r) => i18n.t("ai.knock", { knockNote: r.knockNote }),
  },
  {
    keywords: ["แน่ใจ", "ชัวร์", "แม่น", "เชื่อ", "จริง"],
    reply: () => i18n.t("ai.confidence", { percent: rand(88, 96) }),
  },
];

/** Pick a mock chat reply by keyword, falling back to a localized summary. */
export function followUpReply(question: string, r: AnalysisResult): string {
  const q = question.toLowerCase();
  for (const f of FOLLOW_UPS) {
    if (f.keywords.some((k) => q.includes(k))) return f.reply(r);
  }
  return i18n.t("ai.fallback", {
    percent: r.ripenessPercent,
    label: r.ripenessLabel,
    suggestion: r.suggestion,
  });
}
