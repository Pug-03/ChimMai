import { AlertTriangle, Camera, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import DurianGuide from "../DurianGuide";
import { Card } from "../ui";
import StepBadge from "./StepBadge";
import { PHOTO_STEPS, type PhotoKey, type Photos } from "../../lib/capture";
import type { PhotoIssue } from "../../lib/photoQuality";

/** Step 2: one row per angle (stem / body / bottom); each opens the camera. */
export default function PhotoStep({
  photos,
  issues,
  onCapture,
}: {
  photos: Photos;
  issues: Partial<Record<PhotoKey, PhotoIssue | null>>;
  onCapture: (key: PhotoKey) => void;
}) {
  const { t } = useTranslation();
  const done = PHOTO_STEPS.filter((s) => photos[s.key]).length;
  return (
    <Card className="space-y-2 short:p-3">
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <StepBadge n={2} />
        {t("analyze.step1Title", { done })}
      </h2>
      <p className="flex items-center gap-1.5 rounded-xl bg-leaf-50 px-3 py-1.5 text-base font-bold leading-snug text-leaf-700 [@media(max-height:700px)]:hidden">
        <Camera size={18} className="shrink-0" />
        {t("analyze.step1Note")}
      </p>
      <div className="space-y-2">
        {PHOTO_STEPS.map((s) => {
          const src = photos[s.key];
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onCapture(s.key)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 p-2 text-left active:scale-[0.99] short:py-1 ${
                src ? "border-leaf-400 bg-leaf-50" : "border-dashed border-bark-300/50 bg-husk-50"
              }`}
            >
              <span className="relative shrink-0">
                {src ? (
                  <img
                    src={src}
                    alt={t("analyze.photoAlt", { title: t(s.titleKey) })}
                    className="h-12 w-12 rounded-xl border-2 border-leaf-400 object-cover"
                  />
                ) : (
                  <DurianGuide part={s.key} size={46} />
                )}
                {src && (
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-leaf-600 text-white ring-2 ring-white">
                    <Check size={15} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-extrabold leading-tight">
                  {s.no}. {t(s.titleKey)}
                </span>
                <span className="block text-sm text-bark-500 short:hidden">{t(s.hintKey)}</span>
                {src && issues[s.key] && (
                  <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-red-600">
                    <AlertTriangle size={14} className="shrink-0" />
                    {t(`photoQuality.${issues[s.key]}`)}
                  </span>
                )}
              </span>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-sm font-bold ${
                  src ? "bg-leaf-100 text-leaf-700" : "bg-leaf-600 text-white"
                }`}
              >
                <Camera size={16} /> {src ? t("analyze.retake") : t("analyze.takePhoto")}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
