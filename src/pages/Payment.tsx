import { Navigate, useNavigate } from "react-router-dom";
import { CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import PaymentFlow from "../components/PaymentFlow";
import Stepper from "../components/Stepper";
import { clearDraft, loadDraft } from "../lib/draft";
import { useApp } from "../context/AppContext";

export default function Payment() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useApp();
  const draft = loadDraft();

  if (!draft || !draft.plan || draft.plan === "trial") {
    return <Navigate to="/register/middleman/package" replace />;
  }

  const price = t(`packages.${draft.plan}Price`);
  const planLabel = t(`packages.${draft.plan}Title`);

  function enterApp(email: string) {
    const d = draft!;
    setUser({
      role: "middleman",
      firstName: d.firstName,
      lastName: d.lastName,
      shopName: d.shopName,
      phone: d.phone,
      email,
      shopPhoto: d.shopPhoto,
      shopLocation: d.shopLocation,
      commercialRegNo: d.commercialRegNo,
      plan: d.plan!,
      createdAt: Date.now(),
    });
    clearDraft();
    navigate("/app", { replace: true });
  }

  return (
    <PaymentFlow
      title={t("payment.title")}
      headerIcon={<CreditCard size={24} />}
      stepper={<Stepper variant="middleman" current={3} />}
      price={price}
      planLabel={planLabel}
      collectEmail
      successMessage={t("payment.welcome", { name: draft.firstName })}
      successCtaKey="payment.startAnalyze"
      onComplete={enterApp}
    />
  );
}
