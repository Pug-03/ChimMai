import { Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";
import { VARIETIES, type VarietyId } from "../lib/varieties";
import { Card } from "./ui";

/** Optional variety chips; the chosen variety's ripening tip shows below. */
export default function VarietyPicker({
  value,
  onChange,
}: {
  value: VarietyId | null;
  onChange: (v: VarietyId | null) => void;
}) {
  const { t } = useTranslation();
  const options: { id: VarietyId | null; label: string }[] = [
    { id: null, label: t("variety.unknown") },
    ...VARIETIES.map((v) => ({ id: v.id, label: t(`variety.${v.id}.name`) })),
  ];
  return (
    <Card className="space-y-2">
      <h2 className="flex items-center gap-2 text-xl font-extrabold">
        <Sprout size={22} className="text-leaf-700" />
        {t("variety.title")}
        <span className="rounded-full bg-husk-100 px-2 py-0.5 text-sm font-semibold text-bark-500">
          {t("variety.optional")}
        </span>
      </h2>
      <div
        role="radiogroup"
        aria-label={t("variety.title")}
        className="flex flex-wrap gap-2 short:-mx-4 short:flex-nowrap short:overflow-x-auto short:px-4 short:pb-1"
      >
        {options.map((o) => (
          <button
            key={o.id ?? "unknown"}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-base font-bold ${
              value === o.id
                ? "border-leaf-600 bg-leaf-600 text-white"
                : "border-leaf-300 bg-white text-leaf-800"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="rounded-xl bg-leaf-50 px-3 py-2 text-base leading-snug text-bark-700">
        {value ? t(`variety.${value}.tip`) : t("variety.hint")}
      </p>
    </Card>
  );
}
