import { Navigate, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import PaymentFlow from "../components/PaymentFlow";
import { useApp } from "../context/AppContext";
import { CONSUMER_TOPUP_AMOUNT } from "../lib/types";

export default function TopUp() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, setUser } = useApp();

  // Top-up is only meaningful for consumer accounts.
  if (!user || user.plan !== "consumer") {
    return <Navigate to="/app" replace />;
  }

  function grant(email: string) {
    const u = user!;
    setUser({
      ...u,
      email: email || u.email,
      bonusQuota: (u.bonusQuota ?? 0) + CONSUMER_TOPUP_AMOUNT,
    });
    navigate("/app", { replace: true });
  }

  return (
    <PaymentFlow
      title={t("topup.title")}
      headerIcon={<Sparkles size={24} />}
      initialBackTo={-1}
      price={t("topup.price")}
      planLabel={t("topup.planLabel", { count: CONSUMER_TOPUP_AMOUNT })}
      collectEmail
      successMessage={t("topup.success", { count: CONSUMER_TOPUP_AMOUNT })}
      successCtaKey="topup.cta"
      onComplete={grant}
    />
  );
}
