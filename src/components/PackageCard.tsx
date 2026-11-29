import { Check, Flame } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { PackageDef } from "../lib/packages";

/** A single tappable package card (price + details), shared by the signup
 *  package picker and the in-app upgrade screen. When `current` is set the card
 *  is the user's active plan: it is badged "in use" and can't be selected. */
export default function PackageCard({
  pkg,
  onClick,
  current = false,
}: {
  pkg: PackageDef;
  onClick: () => void;
  current?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={current}
      aria-current={current ? "true" : undefined}
      className={`relative w-full rounded-3xl border-4 bg-white p-5 text-left shadow-lg ${
        current
          ? "border-leaf-500 opacity-70"
          : `transition-transform active:scale-[0.98] ${
              pkg.highlight ? "border-husk-400 bg-husk-50" : "border-leaf-200"
            }`
      }`}
    >
      {current && (
        <span className="absolute -top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-leaf-600 px-4 py-1.5 text-base font-extrabold text-white shadow-md">
          <Check size={18} strokeWidth={3} /> {t("upgrade.currentBadge")}
        </span>
      )}
      {pkg.highlight && !current && (
        <span className="absolute -top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-base font-extrabold text-white shadow-md">
          <Flame size={18} /> {t("packages.promo")}
        </span>
      )}
      <div className="flex items-center gap-4">
        <span
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
            pkg.highlight
              ? "bg-husk-200 text-husk-600"
              : "bg-leaf-100 text-leaf-700"
          }`}
        >
          <pkg.Icon size={34} strokeWidth={1.8} />
        </span>
        <div className="flex-1">
          <div className="text-2xl font-extrabold text-bark-800">
            {t(pkg.titleKey)}
          </div>
          <div className="mt-0.5 text-lg text-bark-500">{t(pkg.detailKey)}</div>
        </div>
      </div>
      <div
        className={`mt-3 rounded-2xl py-2.5 text-center text-2xl font-extrabold ${
          pkg.highlight ? "bg-husk-300 text-bark-800" : "bg-leaf-600 text-white"
        }`}
      >
        {t(pkg.priceKey)}
      </div>
    </button>
  );
}

/** Compact tile for a 2-column plan grid: title, short limits and price.
 *  `current` marks the plan already in use (badged, not selectable). */
export function PackageTile({
  pkg,
  onClick,
  current = false,
  delta = null,
}: {
  pkg: PackageDef;
  onClick: () => void;
  current?: boolean;
  /** Baht more (or less) than the plan in use, shown under the price. */
  delta?: number | null;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={current}
      aria-current={current ? "true" : undefined}
      className={`relative flex min-w-0 flex-col items-start gap-1.5 rounded-3xl border-3 p-3 pt-4 text-left shadow-md short:gap-1 short:p-2.5 short:pt-3.5 ${
        current
          ? "border-leaf-600 bg-leaf-50"
          : `transition-transform active:scale-[0.98] ${pkg.highlight ? "border-husk-400 bg-husk-50" : "border-leaf-300 bg-white"}`
      }`}
    >
      {(current || pkg.highlight) && (
        <span
          className={`absolute -top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-extrabold text-white shadow ${
            current ? "bg-leaf-700" : "bg-red-600"
          }`}
        >
          {current ? <Check size={14} strokeWidth={3} /> : <Flame size={14} />}
          {current ? t("upgrade.currentBadge") : t("packages.promo")}
        </span>
      )}
      {/* "Small shop" + a "1 month" chip: shorter than the full title, never wraps. */}
      <span className="whitespace-nowrap text-lg font-extrabold leading-snug text-bark-800 short:text-base">
        {t(
          pkg.plan.endsWith("large")
            ? "packages.sizeLarge"
            : "packages.sizeSmall",
        )}
      </span>
      <span className="rounded-full bg-leaf-100 px-2 text-base font-bold text-leaf-800">
        {t("packages.months", { count: pkg.plan.startsWith("month2") ? 2 : 1 })}
      </span>
      <span className="sr-only">{t(pkg.titleKey)}</span>
      <span className="text-sm font-bold leading-snug text-bark-500 [text-wrap:balance]">
        {t(`plans.${pkg.plan}Limit`)}
      </span>
      <span
        className={`mt-auto w-full rounded-xl py-1.5 text-center text-xl font-extrabold ${
          current
            ? "border-2 border-dashed border-leaf-400 bg-transparent text-leaf-800"
            : pkg.highlight
              ? "bg-husk-300 text-bark-800"
              : "bg-leaf-600 text-white"
        }`}
      >
        {t(pkg.priceKey)}
      </span>
      {delta !== null && (
        <span className="w-full text-center text-base font-bold text-bark-700">
          {delta >= 0
            ? t("upgrade.deltaMore", { baht: delta })
            : t("upgrade.deltaLess", { baht: -delta })}
        </span>
      )}
    </button>
  );
}
