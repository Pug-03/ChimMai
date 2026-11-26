import type { AnalysisRecord, AnalysisResult } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Days until the fruit is best to eat. Older records lack `eatInDays`, so
 *  fall back to the same ripeness bands the mock analysis uses. */
export function eatInDays(result: AnalysisResult): number {
  if (typeof result.eatInDays === "number" && result.eatInDays >= 0) {
    return Math.round(result.eatInDays);
  }
  if (result.ripenessPercent < 60) return 5;
  if (result.ripenessPercent < 75) return 2;
  return 0;
}

/** Local midnight of the day the durian from this record should be ready. */
export function readyDate(record: AnalysisRecord): Date {
  const day = new Date(startOfDay(record.createdAt));
  day.setDate(day.getDate() + eatInDays(record.result));
  return day;
}

/** Reminders that are due today or earlier and not yet dismissed, newest first. */
export function dueReminders(history: AnalysisRecord[], now = Date.now()): AnalysisRecord[] {
  const endOfToday = startOfDay(now) + DAY_MS;
  return history.filter((r) => r.reminder && !r.reminder.done && r.reminder.at < endOfToday);
}

function icsDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

function icsStamp(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Escape text per RFC 5545 (backslash, comma, semicolon, newline). */
function icsText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
}

/** An all-day calendar event on `date` with an alarm at 09:00 that day. */
export function buildIcs(opts: {
  uid: string;
  date: Date;
  title: string;
  description: string;
  now?: number;
}): string {
  const next = new Date(opts.date);
  next.setDate(next.getDate() + 1);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DurianSense//Reminder//EN",
    "BEGIN:VEVENT",
    `UID:${opts.uid}@duriansense`,
    `DTSTAMP:${icsStamp(opts.now ?? Date.now())}`,
    `DTSTART;VALUE=DATE:${icsDate(opts.date)}`,
    `DTEND;VALUE=DATE:${icsDate(next)}`,
    `SUMMARY:${icsText(opts.title)}`,
    `DESCRIPTION:${icsText(opts.description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsText(opts.title)}`,
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Hand a generated file to the browser (iOS opens .ics in Calendar). */
export function downloadFile(name: string, content: string | Blob, type: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
