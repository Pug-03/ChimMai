import { Mic, Square } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Big mic button for speaking a question; turns red and pulses while listening. */
export default function MicButton({
  listening,
  onStart,
  onStop,
  disabled,
}: {
  listening: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={listening ? onStop : onStart}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={listening ? t("voice.stop") : t("voice.start")}
      title={listening ? t("voice.stop") : t("voice.start")}
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-md disabled:opacity-50 ${
        listening ? "animate-rec bg-red-600 text-white" : "bg-husk-300 text-bark-800 active:bg-husk-400"
      }`}
    >
      {listening ? <Square size={22} fill="currentColor" aria-hidden="true" /> : <Mic size={26} aria-hidden="true" />}
    </button>
  );
}
