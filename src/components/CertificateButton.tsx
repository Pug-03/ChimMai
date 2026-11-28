import { useState } from "react";
import { Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { dateLocale } from "../i18n";
import { certificateContent, renderCertificate } from "../lib/certificate";
import { downloadFile } from "../lib/reminder";
import type { AnalysisRecord } from "../lib/types";
import { BigButton } from "./ui";
import { ripenessHex } from "../lib/mockAi";

/** Builds a shareable certificate image and opens the share sheet (or saves it). */
export default function CertificateButton({
  record,
  inHeader = false,
}: {
  record: AnalysisRecord;
  /** Round share icon for the page header instead of a full-width button. */
  inHeader?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const { user } = useApp();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const content = certificateContent(
        record,
        user,
        t,
        dateLocale(i18n.language),
      );
      const blob = await renderCertificate(
        content,
        record.photos.body,
        ripenessHex(record.result.ripenessPercent),
      );
      const file = new File([blob], `durian-${record.id}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            text: t("certificate.shareText"),
          });
          return;
        } catch (e) {
          // User closed the share sheet: nothing else to do.
          if (e instanceof DOMException && e.name === "AbortError") return;
        }
      }
      downloadFile(file.name, blob, "image/png");
      toast.show(t("certificate.savedToast"));
    } catch {
      toast.show(t("certificate.error"), "error");
    } finally {
      setBusy(false);
    }
  }

  if (inHeader) {
    return (
      <button
        type="button"
        onClick={share}
        disabled={busy}
        aria-label={t("certificate.button")}
        title={t("certificate.button")}
        className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white/20 px-3.5 text-base font-bold active:bg-white/35 disabled:opacity-60"
      >
        <Share2 size={20} aria-hidden="true" />
        <span aria-hidden="true">{t("certificate.shareShort")}</span>
      </button>
    );
  }

  return (
    <BigButton variant="outline" size="md" onClick={share} disabled={busy}>
      <span className="inline-flex items-center justify-center gap-2">
        <Share2 size={20} />{" "}
        {busy ? t("certificate.making") : t("certificate.button")}
      </span>
    </BigButton>
  );
}
