import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PHOTO_STEPS, type PhotoKey, type Photos } from "../../lib/capture";
import type { PhotoIssue } from "../../lib/photoQuality";

/** One warning line per taken photo that looks too dark / bright / blurry. */
export default function PhotoIssues({
  photos,
  issues,
}: {
  photos: Photos;
  issues: Partial<Record<PhotoKey, PhotoIssue | null>>;
}) {
  const { t } = useTranslation();
  return (
    <>
      {PHOTO_STEPS.filter((s) => photos[s.key] && issues[s.key]).map((s) => (
        <p key={s.key} className="flex items-center gap-1 text-sm font-bold text-red-600">
          <AlertTriangle size={14} className="shrink-0" />
          {t(s.titleKey)}: {t(`photoQuality.${issues[s.key]}`)}
        </p>
      ))}
    </>
  );
}
