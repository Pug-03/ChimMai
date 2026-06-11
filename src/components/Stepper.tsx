import { Check } from "lucide-react";

export const MIDDLEMAN_STEPS = ["ข้อมูลร้าน", "ยืนยันอีเมล", "แพ็กเกจ", "ชำระเงิน"];
export const CONSUMER_STEPS = ["กรอกข้อมูล", "ยืนยันอีเมล"];

/** Horizontal progress stepper so users always know where they are
 *  in a multi-step flow and how many steps remain. */
export default function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="flex items-start bg-cream px-3 pb-2 pt-3">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex w-full items-center">
              <span
                className={`h-1.5 flex-1 rounded-full ${
                  i === 0 ? "opacity-0" : done || active ? "bg-leaf-500" : "bg-leaf-100"
                }`}
              />
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${
                  done
                    ? "bg-leaf-600 text-white"
                    : active
                      ? "bg-leaf-600 text-white ring-4 ring-leaf-200"
                      : "bg-leaf-100 text-bark-300"
                }`}
              >
                {done ? <Check size={18} strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={`h-1.5 flex-1 rounded-full ${
                  i === steps.length - 1
                    ? "opacity-0"
                    : done
                      ? "bg-leaf-500"
                      : "bg-leaf-100"
                }`}
              />
            </div>
            <span
              className={`text-center text-xs font-bold leading-tight ${
                active || done ? "text-leaf-700" : "text-bark-300"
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
