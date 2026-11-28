import { useTranslation } from "react-i18next";
import { Card } from "../ui";
import PhotoIssues from "./PhotoIssues";
import StepBadge from "./StepBadge";
import { PHOTO_STEPS, type PhotoKey, type Photos } from "../../lib/capture";
import type { PhotoIssue } from "../../lib/photoQuality";
import type { VarietyId } from "../../lib/varieties";

/** Step 4: check variety, photos and sound before sending; tap any to change it. */
export default function ReviewStep({
  variety,
  photos,
  issues,
  audio,
  onEditVariety,
  onEditPhotos,
}: {
  variety: VarietyId | null;
  photos: Photos;
  issues: Partial<Record<PhotoKey, PhotoIssue | null>>;
  audio: string | null;
  onEditVariety: () => void;
  onEditPhotos: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-3 short:space-y-2 short:p-3">
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <StepBadge n={4} />
        {t("analyze.stepReview")}
      </h2>
      <button
        type="button"
        onClick={onEditVariety}
        className="flex w-full items-center justify-between rounded-2xl bg-leaf-50 px-3 py-2 text-left text-lg"
      >
        <span className="font-bold text-bark-500">{t("variety.title")}</span>
        <span className="font-extrabold">{variety ? t(`variety.${variety}.name`) : t("variety.unknown")}</span>
      </button>
      <div className="grid grid-cols-3 gap-2">
        {PHOTO_STEPS.map((s) => (
          <button key={s.key} type="button" onClick={onEditPhotos} className="flex flex-col items-center gap-1">
            <img
              src={photos[s.key] ?? ""}
              alt={t("analyze.photoAlt", { title: t(s.titleKey) })}
              className={`aspect-square w-full max-w-28 rounded-2xl [@media(max-height:700px)]:max-w-20 border-2 object-cover ${
                issues[s.key] ? "border-red-400" : "border-leaf-400"
              }`}
            />
            <span className="text-center text-sm font-bold leading-tight">{t(s.titleKey)}</span>
          </button>
        ))}
      </div>
      <PhotoIssues photos={photos} issues={issues} />
      {audio && <audio src={audio} controls className="w-full" />}
      <p className="text-center text-sm text-bark-500 [@media(max-height:700px)]:hidden">{t("analyze.reviewHint")}</p>
    </Card>
  );
}
