import { Navigate, useNavigate } from "react-router-dom";
import { Gift, Package } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader, PhoneShell } from "../components/ui";
import { PackageTile } from "../components/PackageCard";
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
        <p className="text-center text-xl font-bold text-bark-700 [@media(max-height:700px)]:hidden">
          {t("packages.greeting", { name: draft.firstName })}
        </p>
        {/* Free trial first: no payment, straight into the app. */}
        <button
          type="button"
          onClick={() => choose(TRIAL_PACKAGE.plan)}
          className="flex w-full items-center gap-3 rounded-3xl border-3 border-leaf-500 bg-white p-3 text-left shadow-md active:scale-[0.99]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
            <Gift size={26} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-extrabold leading-snug text-bark-800">{t(TRIAL_PACKAGE.titleKey)}</span>
            <span className="block text-base text-bark-500">{t(TRIAL_PACKAGE.detailKey)}</span>
          </span>
        </button>
        <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 pt-3 short:gap-y-3">
          {[...REGULAR_PACKAGES, ...PROMO_PACKAGES].map((p) => (
            <PackageTile key={p.plan} pkg={p} onClick={() => choose(p.plan)} />
          ))}
        </div>
      </main>
    </PhoneShell>
  );
}
