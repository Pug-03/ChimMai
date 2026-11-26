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

/** Same bands as ripenessDotClass, as raw colours for the canvas. */
function dotHex(p: number): string {
  if (p < 60) return "#16a34a";
  if (p < 75) return "#fbbf24";
  if (p < 90) return "#f97316";
  return "#ef4444";
}

/** Builds a shareable certificate image and opens the share sheet (or saves it). */
export default function CertificateButton({ record }: { record: AnalysisRecord }) {
  const { t, i18n } = useTranslation();
  const { user } = useApp();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const content = certificateContent(record, user, t, dateLocale(i18n.language));
      const blob = await renderCertificate(
        content,
        record.photos.body,
        dotHex(record.result.ripenessPercent),
      );
      const file = new File([blob], `durian-${record.id}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: t("certificate.shareText") });
          return;
        } catch (e) {
          // User closed the share sheet: nothing else to do.
          if (e instanceof DOMException && e.name === "AbortError") return;
        }
      }
      downloadFile(file.name, blob, "image/png");
      toast.show(t("certificate.savedToast"));
    } catch {
      toast.show(t("certificate.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <BigButton variant="outline" onClick={share} disabled={busy}>
      <span className="inline-flex items-center justify-center gap-2">
        <Share2 size={22} /> {busy ? t("certificate.making") : t("certificate.button")}
      </span>
    </BigButton>
  );
}
