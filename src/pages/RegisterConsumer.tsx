import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  BigButton,
  Card,
  Field,
  PageHeader,
  PhoneShell,
} from "../components/ui";
import PhoneField from "../components/PhoneField";
import Stepper from "../components/Stepper";
import PhoneVerify from "../components/EmailVerify";
import { useApp } from "../context/AppContext";
import { DEFAULT_COUNTRY, dialOf } from "../lib/countries";
import { FREE_WEEKLY_LIMIT } from "../lib/types";

export default function RegisterConsumer() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useApp();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [nickname, setNickname] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  // Which field the error is about, so it gets the red border and focus.
  const [errField, setErrField] = useState<string | null>(null);

  const fullPhone = `${dialOf(country)} ${phone.trim()}`;

  function submitForm() {
    if (!nickname.trim()) {
      setErrField("nickname");
      setError(t("registerConsumer.errNickname"));
      return;
    }
    if (!/^\d{9,10}$/.test(phone.replace(/\D/g, ""))) {
      setErrField("phone");
      setError(t("registerConsumer.errPhone"));
      return;
    }
    setError("");
    setErrField(null);
    setStep("verify");
  }

  function onVerified() {
    setUser({
      role: "consumer",
      firstName: nickname.trim(),
      phone: fullPhone,
      plan: "consumer",
      createdAt: Date.now(),
    });
    navigate("/app", { replace: true });
  }

  return (
    <PhoneShell>
      <PageHeader
        title={t("registerConsumer.title")}
        icon={<ShoppingCart size={24} />}
        backTo={step === "form" ? "/" : undefined}
        onBack={step === "form" ? undefined : () => setStep("form")}
      />
      <Stepper variant="consumer" current={step === "form" ? 0 : 1} />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        {step === "verify" ? (
          <>
            <PhoneVerify phone={fullPhone} onVerified={onVerified} />
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> {t("registerConsumer.editInfo")}
            </button>
          </>
        ) : (
          <Card className="space-y-4">
            <p className="text-lg text-bark-500">
              {t("registerConsumer.intro", { count: FREE_WEEKLY_LIMIT })}
            </p>
            <Field
              label={t("registerConsumer.nicknameLabel")}
              invalid={errField === "nickname"}
              errorId="form-error"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t("registerConsumer.nicknamePlaceholder")}
            />
            <PhoneField
              label={t("registerConsumer.phoneLabel")}
              invalid={errField === "phone"}
              errorId="form-error"
              country={country}
              onCountryChange={setCountry}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("registerConsumer.phonePlaceholder")}
            />
            {error && (
              <p
                id="form-error"
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-700"
              >
                <AlertTriangle size={20} className="shrink-0" /> {error}
              </p>
            )}
            <BigButton onClick={submitForm}>
              <span className="inline-flex items-center justify-center gap-2">
                {t("registerConsumer.next")} <ArrowRight size={22} />
              </span>
            </BigButton>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
