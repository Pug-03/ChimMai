import { useState, type ReactNode } from "react";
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

import Mascot from "./Mascot";
import { BigButton, Card, Field, PageHeader, PhoneShell } from "./ui";

const BANKS = [
  { id: "kbank", nameKey: "payment.bankKbank", color: "#138f2d", initial: "K" },
  { id: "scb", nameKey: "payment.bankScb", color: "#4e2e7f", initial: "S" },
  { id: "bbl", nameKey: "payment.bankBbl", color: "#1e4598", initial: "B" },
  {
    id: "ktb",
    nameKey: "payment.bankKtb",
    color: "#04a6e7",
    initial: "K",
    ink: "#002b3d",
  },
  {
    id: "bay",
    nameKey: "payment.bankBay",
    color: "#fec43b",
    initial: "ก",
    ink: "#4a3a00",
  },
  { id: "ttb", nameKey: "payment.bankTtb", color: "#0050f0", initial: "t" },
];

type Bank = (typeof BANKS)[number];
type Step = "bank" | "method" | "card" | "bankapp" | "processing" | "success";

/** Editable credit-card fields, kept together so the card step stays one prop. */
interface CardFields {
  no: string;
  name: string;
  exp: string;
  cvv: string;
}

/** Simulated bank round-trip before the success screen, in milliseconds. */
const PROCESSING_MS = 1800;

// --- Pure input helpers (no React state) ------------------------------------

/** Keep only digits (max 16) and group them in blocks of four. */
function formatCardNumber(raw: string): string {
  return raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Format raw digits as MM/YY once more than two digits are present. */
function formatExpiry(raw: string): string {
  const v = raw.replace(/\D/g, "").slice(0, 4);
  return v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
}

/** Keep only digits, capped at four, for the CVV. */
function sanitizeCvv(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 4);
}

/** True when the value looks like a syntactically valid email address. */
function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Apply the per-field formatter for a card input. */
function formatCardField(field: keyof CardFields, raw: string): string {
  if (field === "no") return formatCardNumber(raw);
  if (field === "exp") return formatExpiry(raw);
  if (field === "cvv") return sanitizeCvv(raw);
  return raw;
}

// --- Small shared presentational bits ---------------------------------------

/** Red inline validation message. */
function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
      <AlertTriangle size={20} className="shrink-0" /> {children}
    </p>
  );
}

/** Yellow "demo mode" hint shown under the pay buttons. */
function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center justify-center gap-1.5 rounded-xl bg-husk-100 px-3 py-2 text-base text-bark-500">
      <Wrench size={16} className="shrink-0" />
      {children}
    </p>
  );
}

/** "Choose another method" link back to the method step. */
function PickOtherLink({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
    >
      <ArrowLeft size={20} /> {t("payment.pickOther")}
    </button>
  );
}

/** Plan + amount-due banner shown above every pre-payment step. */
function PaymentSummary({
  planLabel,
  price,
}: {
  planLabel: string;
  price: string;
}) {
  return (
    <Card className="flex items-center justify-between gap-2 bg-leaf-50 short:flex-wrap short:p-3">
      <div className="min-w-0 short:flex short:w-full short:items-baseline short:justify-between short:gap-2">
        <div className="text-lg text-bark-500">{planLabel}</div>
        <div className="text-3xl font-extrabold text-leaf-800 short:text-2xl">{price}</div>
      </div>
      <Mascot size={56} className="shrink-0 short:hidden" />
    </Card>
  );
}

// --- Steps ------------------------------------------------------------------

interface BankStepProps {
  collectEmail: boolean;
  email: string;
  emailError: string;
  onEmailChange: (value: string) => void;
  onPickBank: (bank: Bank) => void;
}

/** Step 1: optional receipt email, then the bank grid. */
function BankStep({
  collectEmail,
  email,
  emailError,
  onEmailChange,
  onPickBank,
}: BankStepProps) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-3">
      {collectEmail && (
        <details
          className="ds-more rounded-2xl border-2 border-leaf-200 bg-leaf-50/60 px-3 py-1"
          open={!!emailError || !!email}
        >
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-lg font-bold text-leaf-800">
            {t("payment.wantReceipt")}
          </summary>
          <div className="space-y-2 pb-2">
            <Field
              label={t("payment.emailLabel")}
              optional
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder={t("payment.emailPlaceholder")}
            />
            {emailError && <ErrorNote>{emailError}</ErrorNote>}
            <p className="text-sm text-bark-500 short:hidden">
              {t("payment.emailHint")}
            </p>
          </div>
        </details>
      )}
      <h2 className="text-2xl font-extrabold">{t("payment.step1")}</h2>
      <div className="grid grid-cols-2 gap-3">
        {BANKS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onPickBank(b)}
            className="flex min-h-14 items-center gap-2.5 rounded-2xl border-2 border-leaf-300 bg-white px-3 py-1.5 text-left shadow-sm active:bg-leaf-50"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl font-extrabold"
              style={{
                backgroundColor: b.color,
                color: b.ink ?? "#fff",
                textShadow: b.ink ? "none" : "0 1px 2px rgb(0 0 0 / 0.55)",
              }}
            >
              {b.initial}
            </span>
            <span className="min-w-0 text-lg font-bold leading-snug">
              {t(b.nameKey)}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

interface MethodStepProps {
  bank: Bank;
  onChangeBank: () => void;
  onPayViaApp: () => void;
  onPayCard: () => void;
}

/** Step 2: choose between the bank app or a card. */
function MethodStep({
  bank,
  onChangeBank,
  onPayViaApp,
  onPayCard,
}: MethodStepProps) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-4 short:space-y-3 short:p-3">
      <h2 className="text-2xl font-extrabold">{t("payment.step2")}</h2>
      <p className="text-lg text-bark-500">
        {t("payment.bankLabel")}{" "}
        <span className="font-bold">{t(bank.nameKey)}</span>{" "}
        <button
          type="button"
          onClick={onChangeBank}
          className="ml-1 inline-flex min-h-11 items-center px-1 font-bold text-leaf-700 underline"
        >
          {t("payment.change")}
        </button>
      </p>
      <button
        type="button"
        onClick={onPayViaApp}
        className="flex w-full items-center gap-4 rounded-2xl border-3 border-leaf-400 bg-leaf-50 p-4 text-left active:bg-leaf-100"
      >
        <Smartphone
          className="shrink-0 text-leaf-700"
          size={36}
          strokeWidth={1.8}
        />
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
        onClick={onPayCard}
        className="flex w-full items-center gap-4 rounded-2xl border-3 border-husk-400 bg-husk-50 p-4 text-left active:bg-husk-100"
      >
        <CreditCard
          className="shrink-0 text-husk-600"
          size={36}
          strokeWidth={1.8}
        />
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
  );
}

interface BankAppStepProps {
  bank: Bank;
  price: string;
  onPay: () => void;
  onBack: () => void;
}

/** "Pay via bank app" step — simulated handoff to the bank's app. */
function BankAppStep({ bank, price, onPay, onBack }: BankAppStepProps) {
  const { t } = useTranslation();
  return (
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
      <BigButton onClick={onPay}>
        <span className="inline-flex items-center justify-center gap-2">
          {t("payment.payNow")} <ArrowRight size={22} />
        </span>
      </BigButton>
      <DemoNote>{t("payment.demoBankApp")}</DemoNote>
      <PickOtherLink onClick={onBack} />
    </Card>
  );
}

interface CardStepProps {
  card: CardFields;
  error: string;
  price: string;
  onChange: (field: keyof CardFields, value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}

/** Credit/debit card entry step. */
function CardStep({
  card,
  error,
  price,
  onChange,
  onSubmit,
  onBack,
}: CardStepProps) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-4 short:space-y-3 short:p-3">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        <CreditCard size={26} /> {t("payment.cardTitle")}
      </h2>
      <Field
        label={t("payment.cardNo")}
        inputMode="numeric"
        value={card.no}
        onChange={(e) => onChange("no", e.target.value)}
        placeholder="1234 5678 9012 3456"
      />
      <Field
        label={t("payment.cardName")}
        value={card.name}
        onChange={(e) => onChange("name", e.target.value)}
        placeholder="SOMCHAI JAIDEE"
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label={t("payment.cardExp")}
          inputMode="numeric"
          value={card.exp}
          onChange={(e) => onChange("exp", e.target.value)}
          placeholder="12/27"
        />
        <Field
          label={t("payment.cvv")}
          inputMode="numeric"
          type="password"
          value={card.cvv}
          onChange={(e) => onChange("cvv", e.target.value)}
          placeholder="•••"
        />
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      <BigButton onClick={onSubmit}>
        <span className="inline-flex items-center justify-center gap-2">
          <Lock size={20} /> {t("payment.pay", { price })}
        </span>
      </BigButton>
      <DemoNote>{t("payment.demoCard")}</DemoNote>
      <PickOtherLink onClick={onBack} />
    </Card>
  );
}

/** Spinner shown while the payment is "processing". */
function ProcessingStep() {
  const { t } = useTranslation();
  return (
    <Card className="space-y-4 py-12 text-center">
      <Mascot size={110} mood="thinking" className="mx-auto animate-bob" />
      <h2 className="text-2xl font-extrabold">{t("payment.processing")}</h2>
      <p className="text-lg text-bark-500">{t("payment.processingWait")}</p>
    </Card>
  );
}

interface SuccessStepProps {
  planLabel: string;
  price: string;
  message?: string;
  receiptEmail: string | null;
  ctaKey: string;
  onDone: () => void;
}

/** Final confirmation screen with the receipt line and CTA. */
function SuccessStep({
  planLabel,
  price,
  message,
  receiptEmail,
  ctaKey,
  onDone,
}: SuccessStepProps) {
  const { t } = useTranslation();
  return (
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
      {message && <p className="text-lg text-bark-500">{message}</p>}
      {receiptEmail && (
        <p className="text-base text-bark-400">
          {t("payment.emailReceipt", { email: receiptEmail })}
        </p>
      )}
      <BigButton onClick={onDone}>{t(ctaKey)}</BigButton>
    </Card>
  );
}

interface PaymentFlowProps {
  /** Header title and icon. */
  title: string;
  headerIcon: ReactNode;
  /** Optional stepper rendered under the header (middleman signup uses it). */
  stepper?: ReactNode;
  /** Where the back button goes from the first step. */
  initialBackTo?: string | -1;
  /** Custom back handler for the first step; takes precedence over `initialBackTo`. */
  onBack?: () => void;
  /** Display text for the amount due, e.g. "299 บาท". */
  price: string;
  /** Display text describing what is being bought. */
  planLabel: string;
  /** Collect an email for the receipt before choosing a bank. */
  collectEmail?: boolean;
  /** Extra line shown on the success screen (already translated). */
  successMessage?: string;
  /** i18n key for the final button on the success screen. */
  successCtaKey: string;
  /** Called when the user taps the success-screen button. Receives the
   *  trimmed email (empty string when email isn't collected). */
  onComplete: (email: string) => void;
}

/**
 * Mocked multi-step payment flow (bank → method → card/bank-app → success),
 * shared by the merchant signup and the consumer top-up. Holds the form state
 * and delegates each step to a small presentational component; `onComplete`
 * fires when the user leaves the success screen.
 */
export default function PaymentFlow({
  title,
  headerIcon,
  stepper,
  initialBackTo = -1,
  onBack,
  price,
  planLabel,
  collectEmail = true,
  successMessage,
  successCtaKey,
  onComplete,
}: PaymentFlowProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>("bank");
  const [bank, setBank] = useState<Bank | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [card, setCard] = useState<CardFields>({
    no: "",
    name: "",
    exp: "",
    cvv: "",
  });
  const [cardError, setCardError] = useState("");

  function startProcessing() {
    setStep("processing");
    setTimeout(() => setStep("success"), PROCESSING_MS);
  }

  function changeEmail(value: string) {
    setEmail(value);
    setEmailError("");
  }

  function pickBank(picked: Bank) {
    // The receipt email is optional; only check it when something was typed.
    if (collectEmail && email.trim() && !isValidEmail(email)) {
      setEmailError(t("payment.errEmail"));
      return;
    }
    setEmailError("");
    setBank(picked);
    setStep("method");
  }

  function changeCard(field: keyof CardFields, raw: string) {
    setCard((prev) => ({ ...prev, [field]: formatCardField(field, raw) }));
  }

  function submitCard() {
    if (card.no.replace(/\s/g, "").length < 15) {
      setCardError(t("payment.errCardNo"));
      return;
    }
    if (
      !card.name.trim() ||
      !/^\d{2}\/\d{2}$/.test(card.exp) ||
      card.cvv.length < 3
    ) {
      setCardError(t("payment.errCard"));
      return;
    }
    setCardError("");
    startProcessing();
  }

  const isPrePayment = step !== "processing" && step !== "success";
  const receiptEmail = collectEmail && email.trim() ? email.trim() : null;

  return (
    <PhoneShell>
      <PageHeader
        title={title}
        icon={headerIcon}
        // Back always goes one step back: bank grid → leave the flow,
        // method → bank grid, card / bank app → method. None while paying.
        backTo={step === "bank" && !onBack ? initialBackTo : undefined}
        onBack={
          step === "bank"
            ? onBack
            : step === "method"
              ? () => setStep("bank")
              : step === "card" || step === "bankapp"
                ? () => setStep("method")
                : undefined
        }
      />
      {stepper}
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-4">
        {isPrePayment && <PaymentSummary planLabel={planLabel} price={price} />}

        {step === "bank" && (
          <BankStep
            collectEmail={collectEmail}
            email={email}
            emailError={emailError}
            onEmailChange={changeEmail}
            onPickBank={pickBank}
          />
        )}

        {step === "method" && bank && (
          <MethodStep
            bank={bank}
            onChangeBank={() => setStep("bank")}
            onPayViaApp={() => setStep("bankapp")}
            onPayCard={() => setStep("card")}
          />
        )}

        {step === "bankapp" && bank && (
          <BankAppStep
            bank={bank}
            price={price}
            onPay={startProcessing}
            onBack={() => setStep("method")}
          />
        )}

        {step === "card" && (
          <CardStep
            card={card}
            error={cardError}
            price={price}
            onChange={changeCard}
            onSubmit={submitCard}
            onBack={() => setStep("method")}
          />
        )}

        {step === "processing" && <ProcessingStep />}

        {step === "success" && (
          <SuccessStep
            planLabel={planLabel}
            price={price}
            message={successMessage}
            receiptEmail={receiptEmail}
            ctaKey={successCtaKey}
            onDone={() => onComplete(email.trim())}
          />
        )}
      </main>
    </PhoneShell>
  );
}
