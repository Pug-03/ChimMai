import { Navigate, useNavigate } from "react-router-dom";
import { Flame, Package } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader, PhoneShell } from "../components/ui";
import PackageCard from "../components/PackageCard";
import Stepper from "../components/Stepper";
import { clearDraft, loadDraft, saveDraft } from "../lib/draft";
import { useApp } from "../context/AppContext";
import {
  PROMO_PACKAGES,
  REGULAR_PACKAGES,
  TRIAL_PACKAGE,
} from "../lib/packages";
import type { Plan } from "../lib/types";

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
        <PackageCard pkg={TRIAL_PACKAGE} onClick={() => choose(TRIAL_PACKAGE.plan)} />

        <div className="flex items-center gap-3 pt-1">
          <span className="h-px flex-1 bg-leaf-200" />
          <span className="text-base font-extrabold text-bark-500">
            {t("packages.regularHeader")}
          </span>
          <span className="h-px flex-1 bg-leaf-200" />
        </div>
        {REGULAR_PACKAGES.map((p) => (
          <PackageCard key={p.plan} pkg={p} onClick={() => choose(p.plan)} />
        ))}

        <div className="flex items-center gap-3 pt-1">
          <span className="h-px flex-1 bg-husk-300" />
          <span className="inline-flex items-center gap-1.5 text-base font-extrabold text-red-500">
            <Flame size={16} /> {t("packages.promoHeader")}
          </span>
          <span className="h-px flex-1 bg-husk-300" />
        </div>
        {PROMO_PACKAGES.map((p) => (
          <PackageCard key={p.plan} pkg={p} onClick={() => choose(p.plan)} />
        ))}
      </main>
    </PhoneShell>
  );
}
