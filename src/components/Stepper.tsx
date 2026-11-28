import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

export type StepperVariant = "consumer" | "middleman";

const STEP_KEYS: Record<StepperVariant, string[]> = {
  middleman: ["stepper.shop", "stepper.email", "stepper.package", "stepper.payment"],
  consumer: ["stepper.fill", "stepper.email"],
};

/** Horizontal progress stepper so users always know where they are
 *  in a multi-step flow and how many steps remain. */
export default function Stepper({
  variant,
  current,
}: {
  variant: StepperVariant;
  current: number;
}) {
  const { t } = useTranslation();
  const steps = STEP_KEYS[variant].map((k) => t(k));
  return (
    <ol className="flex items-start bg-cream px-3 pb-2 pt-3">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full items-center">
              <span
                className={`h-1.5 flex-1 ${
                  i === 0 ? "opacity-0" : done || active ? "bg-leaf-500" : "bg-leaf-100"
                }`}
              />
              <span
                className={`mx-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${
                  done
                    ? "bg-leaf-600 text-white"
                    : active
                      ? "bg-leaf-600 text-white ring-2 ring-leaf-400 ring-offset-2"
                      : "bg-leaf-100 text-bark-500"
                }`}
              >
                {done ? <Check size={18} strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={`h-1.5 flex-1 ${
                  i === steps.length - 1
                    ? "opacity-0"
                    : done
                      ? "bg-leaf-500"
                      : "bg-leaf-100"
                }`}
              />
            </div>
            <span
              className={`whitespace-nowrap text-center text-base font-bold leading-tight short:hidden ${
                active || done ? "text-leaf-700" : "text-bark-500"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
