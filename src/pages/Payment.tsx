import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Wrench,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, Field, PageHeader, PhoneShell } from "../components/ui";
import Stepper from "../components/Stepper";
import Mascot from "../components/Mascot";
import { clearDraft, loadDraft } from "../lib/draft";
import { useApp } from "../context/AppContext";

const BANKS = [
  { id: "kbank", nameKey: "payment.bankKbank", color: "#138f2d", initial: "K" },
  { id: "scb", nameKey: "payment.bankScb", color: "#4e2e7f", initial: "S" },
  { id: "bbl", nameKey: "payment.bankBbl", color: "#1e4598", initial: "B" },
  { id: "ktb", nameKey: "payment.bankKtb", color: "#04a6e7", initial: "K" },
  { id: "bay", nameKey: "payment.bankBay", color: "#fec43b", initial: "ก" },
  { id: "ttb", nameKey: "payment.bankTtb", color: "#0050f0", initial: "t" },
];

type Step = "bank" | "method" | "card" | "bankapp" | "processing" | "success";

export default function Payment() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useApp();
  const draft = loadDraft();
  const [step, setStep] = useState<Step>("bank");
  const [bank, setBank] = useState<(typeof BANKS)[number] | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [cardNo, setCardNo] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardError, setCardError] = useState("");

  if (!draft || !draft.plan || draft.plan === "trial") {
    return <Navigate to="/register/middleman/package" replace />;
  }

  const price = draft.plan === "month2" ? t("payment.price2") : t("payment.price1");
  const planLabel =
    draft.plan === "month2" ? t("payment.planMonth2") : t("payment.planMonth1");

  function finishPayment() {
    setStep("processing");
    setTimeout(() => setStep("success"), 1800);
  }

  function enterApp() {
    const d = draft!;
    setUser({
      role: "middleman",
      firstName: d.firstName,
      lastName: d.lastName,
      shopName: d.shopName,
      phone: d.phone,
      email: email.trim(),
      shopPhoto: d.shopPhoto,
      shopLocation: d.shopLocation,
      commercialRegNo: d.commercialRegNo,
      plan: d.plan!,
      createdAt: Date.now(),
    });
    clearDraft();
    navigate("/app", { replace: true });
  }

  function submitCard() {
    if (cardNo.replace(/\s/g, "").length < 15) {
      setCardError(t("payment.errCardNo"));
      return;
    }
    if (!cardName.trim() || !/^\d{2}\/\d{2}$/.test(cardExp) || cardCvv.length < 3) {
      setCardError(t("payment.errCard"));
      return;
    }
    setCardError("");
    finishPayment();
  }

  const summary = (
    <Card className="flex items-center justify-between bg-leaf-50">
      <div>
        <div className="text-lg text-bark-500">{planLabel}</div>
        <div className="text-3xl font-extrabold text-leaf-800">{price}</div>
      </div>
      <Mascot size={56} />
    </Card>
  );

  return (
    <PhoneShell>
      <PageHeader
        title={t("payment.title")}
        icon={<CreditCard size={24} />}
        backTo={step === "bank" ? -1 : undefined}
      />
      <Stepper variant="middleman" current={3} />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        {step !== "processing" && step !== "success" && summary}

        {step === "bank" && (
          <Card className="space-y-3">
            <Field
              label={t("payment.emailLabel")}
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
              placeholder={t("payment.emailPlaceholder")}
            />
            {emailError && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                <AlertTriangle size={20} className="shrink-0" /> {emailError}
              </p>
            )}
            <p className="text-sm text-bark-500">{t("payment.emailHint")}</p>
            <h2 className="text-2xl font-extrabold">{t("payment.step1")}</h2>
            <div className="grid grid-cols-2 gap-3">
              {BANKS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      setEmailError(t("payment.errEmail"));
                      return;
                    }
                    setEmailError("");
                    setBank(b);
                    setStep("method");
                  }}
                  className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-leaf-200 bg-white p-2.5 shadow-sm active:bg-leaf-50"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-full text-2xl font-extrabold text-white"
                    style={{ backgroundColor: b.color }}
                  >
                    {b.initial}
                  </span>
                  <span className="text-lg font-bold">{t(b.nameKey)}</span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {step === "method" && bank && (
          <Card className="space-y-4">
            <h2 className="text-2xl font-extrabold">{t("payment.step2")}</h2>
            <p className="text-lg text-bark-500">
              {t("payment.bankLabel")}{" "}
              <span className="font-bold">{t(bank.nameKey)}</span>{" "}
              <button
                type="button"
                onClick={() => setStep("bank")}
                className="ml-1 font-bold text-leaf-700 underline"
              >
                {t("payment.change")}
              </button>
            </p>
            <button
              type="button"
              onClick={() => setStep("bankapp")}
              className="flex w-full items-center gap-4 rounded-2xl border-3 border-leaf-400 bg-leaf-50 p-4 text-left active:bg-leaf-100"
            >
              <Smartphone className="shrink-0 text-leaf-700" size={36} strokeWidth={1.8} />
              <span>
                <span className="block text-xl font-extrabold">
                  {t("payment.payViaApp")}
                </span>
                <span className="text-base text-bark-500">
                  {t("payment.payViaAppDesc", { bank: t(bank.nameKey) })}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStep("card")}
              className="flex w-full items-center gap-4 rounded-2xl border-3 border-husk-400 bg-husk-50 p-4 text-left active:bg-husk-100"
            >
              <CreditCard className="shrink-0 text-husk-600" size={36} strokeWidth={1.8} />
              <span>
                <span className="block text-xl font-extrabold">
                  {t("payment.card")}
                </span>
                <span className="text-base text-bark-500">
                  {t("payment.cardDesc")}
                </span>
              </span>
            </button>
          </Card>
        )}

        {step === "bankapp" && bank && (
          <Card className="space-y-4 text-center">
            <span
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl text-4xl font-extrabold text-white shadow-lg"
              style={{ backgroundColor: bank.color }}
            >
              {bank.initial}
            </span>
            <h2 className="text-2xl font-extrabold">
              {t("payment.openBankApp", { bank: t(bank.nameKey) })}
            </h2>
            <p className="text-lg leading-relaxed text-bark-500">
              {t("payment.bankAppInstr1")}
              <br />
              {t("payment.bankAppInstr2")}{" "}
              <span className="font-extrabold text-bark-800">{price}</span>
            </p>
            <BigButton onClick={finishPayment}>
              <span className="inline-flex items-center justify-center gap-2">
                {t("payment.payNow")} <ArrowRight size={22} />
              </span>
            </BigButton>
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-husk-100 px-3 py-2 text-base text-bark-500">
              <Wrench size={16} className="shrink-0" />
              {t("payment.demoBankApp")}
            </p>
            <button
              type="button"
              onClick={() => setStep("method")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> {t("payment.pickOther")}
            </button>
          </Card>
        )}

        {step === "card" && (
          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold">
              <CreditCard size={26} /> {t("payment.cardTitle")}
            </h2>
            <Field
              label={t("payment.cardNo")}
              inputMode="numeric"
              value={cardNo}
              onChange={(e) =>
                setCardNo(
                  e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 16)
                    .replace(/(\d{4})(?=\d)/g, "$1 ")
                )
              }
              placeholder="1234 5678 9012 3456"
            />
            <Field
              label={t("payment.cardName")}
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="SOMCHAI JAIDEE"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label={t("payment.cardExp")}
                inputMode="numeric"
                value={cardExp}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setCardExp(v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v);
                }}
                placeholder="12/27"
              />
              <Field
                label={t("payment.cvv")}
                inputMode="numeric"
                type="password"
                value={cardCvv}
                onChange={(e) =>
                  setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                placeholder="•••"
              />
            </div>
            {cardError && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                <AlertTriangle size={20} className="shrink-0" /> {cardError}
              </p>
            )}
            <BigButton onClick={submitCard}>
              <span className="inline-flex items-center justify-center gap-2">
                <Lock size={20} /> {t("payment.pay", { price })}
              </span>
            </BigButton>
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-husk-100 px-3 py-2 text-base text-bark-500">
              <Wrench size={16} className="shrink-0" />
              {t("payment.demoCard")}
            </p>
            <button
              type="button"
              onClick={() => setStep("method")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> {t("payment.pickOther")}
            </button>
          </Card>
        )}

        {step === "processing" && (
          <Card className="space-y-4 py-12 text-center">
            <Mascot size={110} mood="thinking" className="mx-auto animate-bob" />
            <h2 className="text-2xl font-extrabold">{t("payment.processing")}</h2>
            <p className="text-lg text-bark-500">{t("payment.processingWait")}</p>
          </Card>
        )}

        {step === "success" && (
          <Card className="space-y-4 py-8 text-center">
            <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-leaf-100 text-leaf-600">
              <CheckCircle2 size={72} strokeWidth={1.8} />
            </span>
            <h2 className="text-3xl font-extrabold text-leaf-700">
              {t("payment.success")}
            </h2>
            <p className="text-xl text-bark-700">
              {planLabel} • {price}
            </p>
            <p className="text-lg text-bark-500">
              {t("payment.welcome", { name: draft.firstName })}
            </p>
            <p className="text-base text-bark-400">
              {t("payment.emailReceipt", { email: email.trim() })}
            </p>
            <BigButton onClick={enterApp}>{t("payment.startAnalyze")}</BigButton>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
