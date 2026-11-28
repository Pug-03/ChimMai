import { useTranslation } from "react-i18next";

/** "Step 2 of 4 · Take 3 photos" plus one segment per step. */
export default function StepProgress({ step, names }: { step: number; names: string[] }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-1.5 bg-cream px-4 pb-1 pt-2.5">
      <p className="flex items-baseline gap-2 text-base font-extrabold">
        <span className="text-leaf-700">{t("analyze.stepOf", { n: step + 1, total: names.length })}</span>
        <span className="truncate">· {names[step]}</span>
      </p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${names.length}, 1fr)` }} aria-hidden="true">
        {names.map((name, i) => (
          <span key={name} className={`h-2 rounded-full ${i <= step ? "bg-leaf-600" : "bg-leaf-100"}`} />
        ))}
      </div>
    </div>
  );
}
