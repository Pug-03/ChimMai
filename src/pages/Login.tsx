import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, LogIn } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import PhoneField from "../components/PhoneField";
import PhoneVerify from "../components/EmailVerify";
import { useApp } from "../context/AppContext";
import { findAccountByPhone } from "../lib/storage";
import { DEFAULT_COUNTRY, dialOf } from "../lib/countries";
import type { User } from "../lib/types";

/** Sign-in for users who already registered: phone number -> OTP -> session. */
export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useApp();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [account, setAccount] = useState<User | null>(null);
  const [error, setError] = useState("");
  // Which field the error is about, so it gets the red border and focus.
  const [errField, setErrField] = useState<string | null>(null);

  const fullPhone = `${dialOf(country)} ${phone.trim()}`;

  function submitForm() {
    if (!/^\d{9,10}$/.test(phone.replace(/\D/g, ""))) {
      setErrField("phone");
      setError(t("login.errPhone"));
      return;
    }
    const found = findAccountByPhone(fullPhone);
    if (!found) {
      setErrField("phone");
      setError(t("login.errNoAccount"));
      return;
    }
    setAccount(found);
    setError("");
    setErrField(null);
    setStep("verify");
  }

  function onVerified() {
    if (!account) return;
    setUser(account);
    navigate("/app", { replace: true });
  }

  return (
    <PhoneShell>
      <PageHeader
        title={t("login.title")}
        icon={<LogIn size={24} />}
        backTo={step === "form" ? "/" : undefined}
        onBack={step === "form" ? undefined : () => setStep("form")}
      />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        {step === "verify" ? (
          <>
            <PhoneVerify phone={fullPhone} onVerified={onVerified} />
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> {t("login.editPhone")}
            </button>
          </>
        ) : (
          <Card className="space-y-4">
            <p className="text-lg text-bark-500">{t("login.intro")}</p>
            <PhoneField
              label={t("login.phoneLabel")}
              invalid={errField === "phone"}
              errorId="form-error"
              country={country}
              onCountryChange={setCountry}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError("");
              }}
              placeholder={t("login.phonePlaceholder")}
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
                {t("login.next")} <ArrowRight size={22} />
              </span>
            </BigButton>
            <p className="text-center text-base text-bark-500">
              {t("login.noAccount")}{" "}
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex min-h-11 items-center px-1 font-bold text-leaf-700 underline"
              >
                {t("login.signUp")}
              </button>
            </p>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
