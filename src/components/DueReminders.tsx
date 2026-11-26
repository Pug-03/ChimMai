import { useNavigate } from "react-router-dom";
import { BellRing } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";
import { dateLocale } from "../i18n";
import { dueReminders } from "../lib/reminder";

/** In-app nudge for reminders that have come due (shown on the home screen). */
export default function DueReminders() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { history, updateRecord } = useApp();
  const due = dueReminders(history);
  if (due.length === 0) return null;

  return (
    <div className="space-y-2">
      {due.map((r) => (
        <div
          key={r.id}
          role="status"
          className="flex items-center gap-3 rounded-3xl border-2 border-husk-300 bg-husk-50 p-3 shadow-md"
        >
          <BellRing size={28} className="shrink-0 text-husk-600" />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-extrabold leading-tight">{t("reminder.dueTitle")}</div>
            <div className="text-base text-bark-700">
              {t("reminder.dueBody", {
                date: new Date(r.createdAt).toLocaleDateString(dateLocale(i18n.language), {
                  dateStyle: "medium",
                }),
              })}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              onClick={() => navigate(`/app/analysis/${r.id}`)}
              className="min-h-11 rounded-xl bg-leaf-600 px-3 text-base font-bold text-white active:bg-leaf-700"
            >
              {t("reminder.open")}
            </button>
            <button
              type="button"
              onClick={() =>
                updateRecord(r.id, (x) => ({
                  ...x,
                  reminder: x.reminder && { ...x.reminder, done: true },
                }))
              }
              className="min-h-9 text-sm font-bold text-bark-500 underline"
            >
              {t("reminder.dismiss")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
