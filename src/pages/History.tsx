import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ClipboardList, Layers } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import LotSummaryCard from "../components/LotSummaryCard";
import Mascot from "../components/Mascot";
import { useApp } from "../context/AppContext";
import { lotNames, lotSummary } from "../lib/lots";
import { ripenessDotClass } from "../lib/mockAi";
import { dateLocale } from "../i18n";
import { groupByDay } from "../lib/historyGroups";
import { readyDate } from "../lib/reminder";
import type { AnalysisRecord } from "../lib/types";

export default function History() {
  const { t, i18n } = useTranslation();
  const { history } = useApp();
  const lots = lotNames(history);
  const [lot, setLot] = useState<string | null>(null);
  const shown = lot ? history.filter((r) => r.lot === lot) : history;

  return (
    <PhoneShell>
      <PageHeader
        title={t("history.title")}
        icon={<ClipboardList size={24} />}
      />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-4 pt-3">
        {history.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <Mascot size={130} mood="thinking" />
            <p className="text-xl font-bold text-bark-500">
              {t("history.empty")}
            </p>
            <Link
              to="/app"
              className="rounded-2xl bg-leaf-600 px-6 py-4 text-xl font-bold text-white shadow-md active:bg-leaf-700"
            >
              {t("history.goAnalyze")}
            </Link>
          </div>
        ) : (
          <>
            {lots.length > 0 && (
              <>
                <div
                  role="group"
                  aria-label={t("lot.filterAria")}
                  className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                >
                  {[null, ...lots].map((name) => (
                    <button
                      key={name ?? "__all"}
                      type="button"
                      aria-pressed={lot === name}
                      onClick={() => setLot(name)}
                      className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-base font-bold ${
                        lot === name
                          ? "border-leaf-600 bg-leaf-600 text-white"
                          : "border-leaf-300 bg-white text-leaf-800"
                      }`}
                    >
                      {name ?? t("lot.all")}
                    </button>
                  ))}
                </div>
                <LotSummaryCard
                  title={
                    lot
                      ? t("lot.summaryTitle", { name: lot })
                      : t("lot.summaryAll")
                  }
                  summary={lotSummary(history, lot)}
                />
              </>
            )}
            {groupByDay(shown).map((g) => (
              <section
                key={g.day}
                className="space-y-2"
                aria-labelledby={`day-${g.day}`}
              >
                <h2
                  id={`day-${g.day}`}
                  className="px-1 pt-1 text-lg font-extrabold text-bark-700"
                >
                  {g.relative
                    ? t(`history.${g.relative}`)
                    : new Date(g.day).toLocaleDateString(
                        dateLocale(i18n.language),
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        },
                      )}
                </h2>
                {g.items.map((r) => (
                  <Link
                    key={r.id}
                    to={`/app/analysis/${r.id}`}
                    className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-md transition-transform active:scale-[0.98]"
                  >
                    {r.photos.body ? (
                      <img
                        src={r.photos.body}
                        alt={t("history.durianAlt")}
                        className="h-20 w-20 shrink-0 rounded-2xl border-2 border-leaf-200 object-cover"
                      />
                    ) : (
                      <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-leaf-100">
                        <Mascot size={56} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xl font-extrabold">
                        <span
                          className={`h-3 w-3 shrink-0 rounded-full ${ripenessDotClass(
                            r.result.ripenessPercent,
                          )}`}
                        />
                        {r.result.ripenessLabel}
                      </div>
                      <div className="flex min-w-0 items-center gap-2 text-lg text-bark-700">
                        <span className="shrink-0">
                          {t("history.ripeness", {
                            percent: r.result.ripenessPercent,
                          })}
                        </span>
                        {r.lot && !lot && (
                          <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-leaf-100 px-2 py-0.5 text-sm font-bold text-leaf-700">
                            <Layers
                              size={14}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">{r.lot}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 text-base text-bark-500">
                        <span>
                          {new Date(r.createdAt).toLocaleTimeString(
                            dateLocale(i18n.language),
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </span>
                        {!r.outcome && <ReadyChip record={r} />}
                      </div>
                    </div>
                    <ChevronRight
                      className="shrink-0 text-bark-500"
                      size={26}
                    />
                  </Link>
                ))}
              </section>
            ))}
          </>
        )}
      </main>
      <BottomNav />
    </PhoneShell>
  );
}

/** "พร้อม 3 ธ.ค." for fruit still ripening, "พร้อมกินแล้ว" once the day has come. */
function ReadyChip({ record }: { record: AnalysisRecord }) {
  const { t, i18n } = useTranslation();
  const ready = readyDate(record);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const isReady = ready.getTime() <= now.getTime();
  return (
    <span
      className={`rounded-full px-2 text-base font-bold ${
        isReady ? "bg-husk-100 text-bark-800" : "bg-leaf-50 text-leaf-800"
      }`}
    >
      {isReady
        ? t("history.readyNow")
        : t("history.readyOn", {
            date: ready.toLocaleDateString(dateLocale(i18n.language), {
              day: "numeric",
              month: "short",
            }),
          })}
    </span>
  );
}
