import { useTranslation } from "react-i18next";

/** "Step 2 of 4" next to one segment per step. The step's own card carries its name. */
export default function StepProgress({ step, names }: { step: number; names: string[] }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 bg-cream px-4 pb-1 pt-2.5">
      <p className="shrink-0 text-base font-extrabold text-leaf-700">
        {t("analyze.stepOf", { n: step + 1, total: names.length })}
        <span className="sr-only"> · {names[step]}</span>
      </p>
      <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${names.length}, 1fr)` }} aria-hidden="true">
        {names.map((name, i) => (
          <span key={name} className={`h-2.5 rounded-full ${i <= step ? "bg-leaf-600" : "bg-leaf-100"}`} />
        ))}
      </div>
    </div>
  );
}
