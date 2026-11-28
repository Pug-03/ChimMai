import { useRef } from "react";
import { Check, ImagePlus, Utensils, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { outcomeMatched } from "../lib/outcome";
import { fileToThumbnail } from "../lib/storage";
import type { AnalysisRecord, OutcomeVerdict } from "../lib/types";
import { Card } from "./ui";

const VERDICTS: OutcomeVerdict[] = ["unripe", "perfect", "overripe"];

/** "How was it when you opened it?" — collects ground truth for the AI. */
export default function OutcomeCard({ record }: { record: AnalysisRecord }) {
  const { t } = useTranslation();
  const { updateRecord } = useApp();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const { outcome } = record;

  function choose(verdict: OutcomeVerdict) {
    updateRecord(record.id, (r) => ({
      ...r,
      outcome: { verdict, photo: r.outcome?.photo, at: Date.now() },
      // Once the fruit is opened, a pending reminder is no longer useful.
      reminder: r.reminder && { ...r.reminder, done: true },
    }));
    toast.show(t("outcome.savedToast"));
  }

  async function addPhoto(file: File | undefined) {
    if (!file) return;
    const photo = await fileToThumbnail(file).catch(() => null);
    if (!photo) return;
    updateRecord(record.id, (r) => (r.outcome ? { ...r, outcome: { ...r.outcome, photo } } : r));
  }

  if (!outcome) {
    return (
      <Card className="space-y-3 p-4 short:space-y-2 short:p-3 [@media(max-height:700px)]:p-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700 short:hidden">
            <Utensils size={22} />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold leading-snug">{t("outcome.question")}</h2>
            <p className="text-sm text-bark-500 [@media(max-height:700px)]:hidden">{t("outcome.hint")}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {VERDICTS.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => choose(v)}
              className="min-h-12 rounded-xl border-2 border-leaf-300 bg-leaf-50 px-2 text-base font-bold text-leaf-800 active:bg-leaf-100"
            >
              {t(`outcome.${v}`)}
            </button>
          ))}
        </div>
      </Card>
    );
  }

  const matched = outcomeMatched(record);
  return (
    <Card className="space-y-3 p-4 short:space-y-2 short:p-3">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            matched ? "bg-leaf-100 text-leaf-700" : "bg-husk-100 text-husk-600"
          }`}
        >
          {matched ? <Check size={24} strokeWidth={3} /> : <X size={24} strokeWidth={3} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-extrabold leading-snug">
            {t("outcome.thanks", { verdict: t(`outcome.${outcome.verdict}`) })}
          </div>
          <div className="text-base text-bark-700">
            {matched ? t("outcome.matched") : t("outcome.missed")}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            updateRecord(record.id, (r) => ({ ...r, outcome: undefined }))
          }
          className="min-h-11 shrink-0 px-2 text-sm font-bold text-bark-500 underline"
        >
          {t("outcome.change")}
        </button>
      </div>
      {outcome.photo ? (
        <div className="flex items-center gap-3">
          <img
            src={outcome.photo}
            alt={t("outcome.photoAlt")}
            className="h-16 w-16 rounded-xl border-2 border-leaf-300 object-cover"
          />
          <span className="text-base font-bold text-leaf-700">{t("outcome.photoAdded")}</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-leaf-300 text-base font-bold text-leaf-700 active:bg-leaf-50"
        >
          <ImagePlus size={20} /> {t("outcome.addPhoto")}
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => addPhoto(e.target.files?.[0])}
      />
    </Card>
  );
}
