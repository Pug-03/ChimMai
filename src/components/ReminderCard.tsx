import { BellRing, CalendarCheck, CalendarPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { dateLocale } from "../i18n";
import { buildIcs, downloadFile, readyDate } from "../lib/reminder";
import type { AnalysisRecord } from "../lib/types";
import { Card } from "./ui";

/** "Ready to eat on <date>" + a button that saves the reminder and hands the
 *  phone a calendar event (web apps can't schedule notifications themselves). */
export default function ReminderCard({ record, inline = false }: { record: AnalysisRecord; inline?: boolean }) {
  const { t, i18n } = useTranslation();
  const { updateRecord } = useApp();
  const toast = useToast();
  const ready = readyDate(record);
  const isToday = ready.getTime() <= Date.now();
  const fmt = (d: Date | number) =>
    new Date(d).toLocaleDateString(dateLocale(i18n.language), { dateStyle: "medium" });

  function remind() {
    updateRecord(record.id, (r) => ({ ...r, reminder: { at: ready.getTime() } }));
    downloadFile(
      "durian-reminder.ics",
      buildIcs({
        uid: record.id,
        date: ready,
        title: t("reminder.eventTitle"),
        description: t("reminder.eventDesc", {
          date: fmt(record.createdAt),
          percent: record.result.ripenessPercent,
        }),
      }),
      "text/calendar",
    );
    toast.show(t("reminder.setToast"));
  }

  // Already due: the result's "when to eat" line says it; nothing to schedule.
  if (isToday && !record.reminder) return null;

  const Wrap = inline
    ? ({ children }: { children: React.ReactNode }) => (
        <div className="mt-3 flex items-center gap-3 border-t border-husk-100 pt-3">{children}</div>
      )
    : ({ children }: { children: React.ReactNode }) => <Card className="flex items-center gap-3 p-4">{children}</Card>;

  return (
    <Wrap>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-husk-100 text-husk-600 ${inline ? "hidden" : ""}`}
      >
        {record.reminder ? <CalendarCheck size={24} /> : <BellRing size={24} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className={`font-extrabold leading-snug ${inline ? "text-base [text-wrap:balance]" : "text-lg"}`}>
          {isToday
            ? t("reminder.readyToday")
            : t("reminder.readyOn", {
                // In the verdict card a short date ("3 ธ.ค.") keeps the row on one line.
                date: inline
                  ? ready.toLocaleDateString(dateLocale(i18n.language), { day: "numeric", month: "short" })
                  : fmt(ready),
              })}
        </div>
        {record.reminder && (
          <div className="mt-0.5 text-sm font-bold text-leaf-700">{t("reminder.isSet")}</div>
        )}
      </div>
      {!isToday && (
        <button
          type="button"
          onClick={remind}
          className={`inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl px-3 text-base font-bold ${inline ? "whitespace-nowrap px-2.5" : ""} ${
            record.reminder ? "bg-leaf-50 text-leaf-700" : "bg-leaf-600 text-white active:bg-leaf-700"
          }`}
        >
          <CalendarPlus size={18} />
          {record.reminder ? (
            t("reminder.addAgain")
          ) : inline ? (
            <>
              <span className="short:hidden">{t("reminder.remindMe")}</span>
              <span className="hidden short:inline">{t("reminder.remindShort")}</span>
            </>
          ) : (
            t("reminder.remindMe")
          )}
        </button>
      )}
    </Wrap>
  );
}
