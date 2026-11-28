import { useTranslation } from "react-i18next";
import Mascot from "../Mascot";

/** Sticky greeting header with the remaining-quota chip. */
export default function AnalyzeHeader({ name, remaining }: { name: string; remaining: number | null }) {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-leaf-600 px-4 py-3 text-white shadow-md short:py-2">
      <Mascot size={44} className="short:hidden" />
      <div className="flex-1">
        <h1 className="text-xl font-extrabold leading-tight">{t("analyze.greeting", { name })}</h1>
        <p className="text-sm text-leaf-100 [@media(max-height:700px)]:hidden">{t("analyze.subtitle")}</p>
      </div>
      {remaining !== null && (
        <span className="rounded-full bg-white/20 px-3 py-1.5 text-base font-bold">
          {t("analyze.remaining", { count: remaining })}
        </span>
      )}
    </header>
  );
}
