import { Navigate, useNavigate } from "react-router-dom";
import { Calendar, Flame, Gift, Package, Star, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader, PhoneShell } from "../components/ui";
import Stepper from "../components/Stepper";
import { clearDraft, loadDraft, saveDraft } from "../lib/draft";
import { useApp } from "../context/AppContext";
import type { Plan } from "../lib/types";

const PACKAGES: {
  plan: Plan;
  titleKey: string;
  priceKey: string;
  detailKey: string;
  Icon: LucideIcon;
  highlight?: boolean;
}[] = [
  {
    plan: "trial",
    titleKey: "packages.trialTitle",
    priceKey: "packages.trialPrice",
    detailKey: "packages.trialDetail",
    Icon: Gift,
  },
  {
    plan: "month1",
    titleKey: "packages.month1Title",
    priceKey: "packages.month1Price",
    detailKey: "packages.month1Detail",
    Icon: Calendar,
  },
  {
    plan: "month2",
    titleKey: "packages.month2Title",
    priceKey: "packages.month2Price",
    detailKey: "packages.month2Detail",
    Icon: Star,
    highlight: true,
  },
];

export default function PackageSelect() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useApp();
  const draft = loadDraft();

  // Guard: if someone lands here without registering, send them back.
  if (!draft) {
    return <Navigate to="/register/middleman" replace />;
  }

  function choose(plan: Plan) {
    const d = { ...draft!, plan };
    if (plan === "trial") {
      // Free trial: no payment — create the account and enter the app.
      setUser({
        role: "middleman",
        firstName: d.firstName,
        lastName: d.lastName,
        shopName: d.shopName,
        phone: d.phone,
        shopPhoto: d.shopPhoto,
        shopLocation: d.shopLocation,
        commercialRegNo: d.commercialRegNo,
        plan: "trial",
        createdAt: Date.now(),
      });
      clearDraft();
      navigate("/app", { replace: true });
    } else {
      saveDraft(d);
      navigate("/register/middleman/payment");
    }
  }

  return (
    <PhoneShell>
      <PageHeader title={t("packages.title")} icon={<Package size={24} />} backTo={-1} />
      <Stepper variant="middleman" current={2} />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        <p className="text-center text-xl font-bold text-bark-700">
          {t("packages.greeting", { name: draft.firstName })}
        </p>
        {PACKAGES.map((p) => (
          <button
            key={p.plan}
            type="button"
            onClick={() => choose(p.plan)}
            className={`relative w-full rounded-3xl border-4 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98] ${
              p.highlight ? "border-husk-400 bg-husk-50" : "border-leaf-200"
            }`}
          >
            {p.highlight && (
              <span className="absolute -top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-1.5 text-base font-extrabold text-white shadow-md">
                <Flame size={18} /> {t("packages.promo")}
              </span>
            )}
            <div className="flex items-center gap-4">
              <span
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
                  p.highlight ? "bg-husk-200 text-husk-600" : "bg-leaf-100 text-leaf-700"
                }`}
              >
                <p.Icon size={34} strokeWidth={1.8} />
              </span>
              <div className="flex-1">
                <div className="text-2xl font-extrabold text-bark-800">
                  {t(p.titleKey)}
                </div>
                <div className="mt-0.5 text-lg text-bark-500">{t(p.detailKey)}</div>
              </div>
            </div>
            <div
              className={`mt-3 rounded-2xl py-2.5 text-center text-2xl font-extrabold ${
                p.highlight
                  ? "bg-husk-300 text-bark-800"
                  : "bg-leaf-600 text-white"
              }`}
            >
              {t(p.priceKey)}
            </div>
          </button>
        ))}
      </main>
    </PhoneShell>
  );
}
