import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../i18n";

/**
 * Compact 3-way language switcher (TH / EN / 中文). `tone` adapts the colors
 * for placement on the green header ("dark") or on light backgrounds.
 */
export default function LanguageSwitcher({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  const { i18n, t } = useTranslation();
  const current = i18n.language;

  const base =
    tone === "dark"
      ? "bg-white/15 text-white"
      : "bg-leaf-50 text-bark-500 ring-1 ring-leaf-200";
  const activeCls =
    tone === "dark"
      ? "bg-white text-leaf-700"
      : "bg-leaf-600 text-white";
  const idleCls = tone === "dark" ? "text-white/80" : "text-bark-500";

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full p-0.5 ${base}`}
      role="group"
      aria-label={t("lang.switch")}
    >
      <Languages
        size={16}
        className={tone === "dark" ? "ml-1 text-white/80" : "ml-1 text-leaf-600"}
        aria-hidden
      />
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => i18n.changeLanguage(l.code)}
          aria-pressed={current === l.code}
          className={`min-w-9 rounded-full px-2 py-1 text-sm font-bold transition-colors ${
            current === l.code ? activeCls : idleCls
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
