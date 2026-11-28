import { useState } from "react";
import { Layers, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useApp } from "../context/AppContext";
import { defaultLotName, lotNames } from "../lib/lots";
import { Card } from "./ui";

/** Merchant lot control on the home screen: start a lot, see its count, end it. */
export default function LotBar({
  lot,
  onChange,
}: {
  lot: string | null;
  onChange: (lot: string | null) => void;
}) {
  const { t } = useTranslation();
  const { history } = useApp();
  const [naming, setNaming] = useState<string | null>(null);

  if (lot) {
    const count = history.filter((r) => r.lot === lot).length;
    return (
      <Card className="flex items-center gap-3 border-2 border-leaf-300 p-3">
        <Layers size={24} className="shrink-0 text-leaf-700" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-extrabold leading-snug">
            {t("lot.active", { name: lot })}
          </div>
          <div className="text-sm font-bold text-bark-500">{t("lot.activeCount", { count })}</div>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="min-h-11 shrink-0 rounded-xl bg-husk-100 px-3 text-base font-bold text-bark-800 active:bg-husk-200"
        >
          {t("lot.finish")}
        </button>
      </Card>
    );
  }

  if (naming !== null) {
    const name = naming.trim();
    return (
      <Card className="space-y-2 p-3">
        <label className="block">
          <span className="mb-1 block text-base font-bold text-bark-700">{t("lot.nameLabel")}</span>
          <input
            value={naming}
            onChange={(e) => setNaming(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && name && onChange(name)}
            autoFocus
            className="w-full rounded-2xl border-2 border-leaf-500 bg-white px-4 py-2.5 text-lg outline-none focus:border-leaf-700"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setNaming(null)}
            className="min-h-11 rounded-xl bg-husk-100 text-base font-bold text-bark-800"
          >
            {t("lot.cancel")}
          </button>
          <button
            type="button"
            disabled={!name}
            onClick={() => onChange(name)}
            className="min-h-11 rounded-xl bg-leaf-600 text-base font-bold text-white disabled:bg-leaf-200"
          >
            {t("lot.begin")}
          </button>
        </div>
      </Card>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setNaming(defaultLotName(lotNames(history)))}
      className="flex w-full items-center gap-3 rounded-3xl border-2 border-dashed border-leaf-300 bg-white/60 p-3 text-left active:bg-leaf-50"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
        <Plus size={22} />
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-extrabold leading-snug">{t("lot.start")}</span>
        <span className="block text-sm text-bark-500">{t("lot.startHint")}</span>
      </span>
    </button>
  );
}
