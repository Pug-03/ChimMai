import { CloudOff, CloudUpload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "../ui";

/** Offline warning and the "waiting to send" queue — shown on every step. */
export default function ConnectionStatus({
  online,
  pendingCount,
  flushing,
  onSendNow,
}: {
  online: boolean;
  pendingCount: number;
  flushing: boolean;
  onSendNow: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      {!online && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-2xl bg-bark-800 px-4 py-3 text-base font-bold text-white"
        >
          <CloudOff size={22} className="mt-0.5 shrink-0" /> {t("offline.banner")}
        </p>
      )}
      {pendingCount > 0 && (
        <Card className="flex items-center gap-3 border-2 border-husk-300 p-3">
          <CloudUpload size={26} className="shrink-0 text-husk-600" />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-extrabold leading-snug">{t("offline.pending", { count: pendingCount })}</div>
            <div className="text-sm text-bark-500">{t("offline.pendingHint")}</div>
          </div>
          {online && (
            <button
              type="button"
              onClick={onSendNow}
              disabled={flushing}
              className="min-h-11 shrink-0 rounded-xl bg-leaf-600 px-3 text-base font-bold text-white disabled:bg-leaf-200"
            >
              {flushing ? t("offline.sending") : t("offline.sendNow")}
            </button>
          )}
        </Card>
      )}
    </>
  );
}
