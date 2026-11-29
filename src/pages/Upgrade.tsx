import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PageHeader, PhoneShell } from "../components/ui";
import { PackageTile } from "../components/PackageCard";
import PaymentFlow from "../components/PaymentFlow";
import BottomNav from "../components/BottomNav";
import { useApp } from "../context/AppContext";
import { PAID_PACKAGES, priceDelta, type PackageDef } from "../lib/packages";

/** In-app package upgrade for merchants: pick a paid plan, pay (mocked), and
 *  switch the existing account to that plan — no re-registration. */
export default function Upgrade() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, setUser } = useApp();
  const [selected, setSelected] = useState<PackageDef | null>(null);

  // Upgrading only applies to merchant accounts; bounce everyone else.
  if (!user || user.role !== "middleman") {
    return <Navigate to="/app" replace />;
  }

  function activate(email: string) {
    const u = user!;
    setUser({ ...u, email: email || u.email, plan: selected!.plan });
    navigate("/app/profile", { replace: true });
  }

  // Step 2: pay for the chosen plan.
  if (selected) {
    return (
      <PaymentFlow
        title={t("upgrade.title")}
        headerIcon={<Star size={24} />}
        onBack={() => setSelected(null)}
        price={t(selected.priceKey)}
        planLabel={t(selected.titleKey)}
        collectEmail
        successMessage={t("upgrade.success", { plan: t(selected.titleKey) })}
        successCtaKey="upgrade.cta"
        onComplete={activate}
      />
    );
  }

  // Step 1: choose a paid plan. The plan the merchant already owns is shown as
  // "in use" so it's clear they're moving up to a different (bigger) one.
  return (
    <PhoneShell>
      <PageHeader title={t("upgrade.title")} icon={<Star size={24} />} backTo={-1} />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        <p className="text-lg font-bold leading-snug text-bark-700 short:hidden">{t("upgrade.intro")}</p>
        <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 pt-2">
          {PAID_PACKAGES.map((p) => (
            <PackageTile
              key={p.plan}
              pkg={p}
              current={p.plan === user.plan}
              delta={priceDelta(user.plan, p)}
              onClick={() => setSelected(p)}
            />
          ))}
        </div>
      </main>
      <BottomNav />
    </PhoneShell>
  );
}
