import { AlertTriangle, Check, Headphones, Mic, Square } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card } from "../ui";
import StepBadge from "./StepBadge";
import type { AudioRecorder } from "../../hooks/useAudioRecorder";

/** Step 3: record (or upload) the knock sound. */
export default function KnockStep({ recorder, onUpload }: { recorder: AudioRecorder; onUpload: () => void }) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-3 tight:space-y-2 tight:p-3">
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <StepBadge n={3} />
        {t("analyze.step2Title")}
        {recorder.audio && <Check size={22} className="text-leaf-600" strokeWidth={3} />}
      </h2>
      <p className={`text-base text-bark-500 ${recorder.audio ? "tight:hidden" : ""}`}>{t("analyze.step2Desc")}</p>

      {recorder.recording ? (
        <div className="space-y-3 text-center">
          <div className="flex items-center justify-center gap-2 text-2xl font-extrabold text-red-600">
            <span className="h-4 w-4 animate-pulse rounded-full bg-red-600" />
            {t("analyze.recording", { sec: recorder.seconds })}
          </div>
          <button
            type="button"
            onClick={recorder.stop}
            className="animate-rec mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500 text-white shadow-lg active:bg-red-600"
            aria-label={t("analyze.stopRec")}
          >
            <Square size={40} fill="currentColor" />
          </button>
          <p className="text-lg font-bold text-bark-500">{t("analyze.tapToStop")}</p>
        </div>
      ) : (
        <>
          {recorder.audio && (
            <div className="space-y-1 rounded-2xl bg-leaf-50 p-2">
              <p className="flex items-center gap-2 text-base font-bold text-leaf-800">
                <Headphones size={18} /> {t("analyze.listen")}
              </p>
              <audio src={recorder.audio} controls className="w-full" />
            </div>
          )}
          <BigButton variant={recorder.audio ? "outline" : "primary"} onClick={recorder.start}>
            <span className="inline-flex items-center justify-center gap-2">
              <Mic size={22} />
              {recorder.audio ? t("analyze.recordAgain") : t("analyze.startRec")}
            </span>
          </BigButton>
          <button
            type="button"
            onClick={onUpload}
            className="block min-h-12 w-full text-center text-lg font-bold text-leaf-700 underline"
          >
            {t("analyze.uploadAudio")}
          </button>
          {recorder.error && (
            <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
              <AlertTriangle size={20} className="shrink-0" /> {t("analyze.micError")}
            </p>
          )}
        </>
      )}
    </Card>
  );
}
