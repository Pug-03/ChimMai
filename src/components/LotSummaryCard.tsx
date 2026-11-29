import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { LotSummary } from "../lib/lots";
import { Card } from "./ui";

/** Ripeness split for a lot: total / ready to sell / needs time / sell today. */
export default function LotSummaryCard({
  title,
  summary,
  children,
}: {
  title: string;
  summary: LotSummary;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const cells: { label: string; value: number; dot?: string }[] = [
    { label: t("lot.total"), value: summary.total },
    { label: t("lot.ready"), value: summary.ready, dot: "bg-orange-500" },
    { label: t("lot.waiting"), value: summary.waiting, dot: "bg-green-600" },
    { label: t("lot.overripe"), value: summary.overripe, dot: "bg-red-500" },
  ];
  return (
    <Card className="space-y-2 p-3.5 tight:p-3">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {cells.map((c) => (
          <div key={c.label} className="flex flex-col-reverse rounded-2xl bg-husk-50 px-1 py-2 short:py-1">
            <dt className="flex items-center justify-center gap-1 whitespace-nowrap text-base font-bold leading-tight text-bark-500 short:text-sm">
              {c.dot && <span className={`h-2 w-2 shrink-0 rounded-full ${c.dot}`} />}
              {c.label}
            </dt>
            <dd className="text-2xl font-extrabold text-bark-800">{c.value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </Card>
  );
}
