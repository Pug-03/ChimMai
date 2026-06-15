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
        <span className="absolute -top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-1.5 text-base font-extrabold text-white shadow-md">
          <Flame size={18} /> {t("packages.promo")}
        </span>
      )}
      <div className="flex items-center gap-4">
        <span
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
            pkg.highlight ? "bg-husk-200 text-husk-600" : "bg-leaf-100 text-leaf-700"
          }`}
        >
          <pkg.Icon size={34} strokeWidth={1.8} />
        </span>
        <div className="flex-1">
          <div className="text-2xl font-extrabold text-bark-800">{t(pkg.titleKey)}</div>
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
