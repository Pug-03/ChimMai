import { useEffect, useRef, useState } from "react";
import { useToast } from "../context/ToastContext";
import { Check, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card } from "./ui";
import Mascot from "./Mascot";

const LEN = 6;

/**
 * Mocked email verification: any 6-digit code is accepted
 * (the demo code 123456 is shown on screen). The code is entered as six
 * single-digit boxes that auto-advance, support backspace, and accept a paste.
 */
export default function PhoneVerify({
  phone,
  onVerified,
}: {
  phone: string;
  onVerified: () => void;
}) {
  const { t } = useTranslation();
  const toast = useToast();
  const [digits, setDigits] = useState<string[]>(() => Array(LEN).fill(""));
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join("");

  function focusBox(i: number) {
    inputs.current[Math.max(0, Math.min(LEN - 1, i))]?.focus();
  }

  function setAt(i: number, value: string) {
    setDigits((prev) => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  }

  function handleChange(i: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setAt(i, "");
      return;
    }
    setError("");
    // A single keystroke fills this box; multiple digits (autofill) spill over.
    setDigits((prev) => {
      const next = [...prev];
      for (let k = 0; k < clean.length && i + k < LEN; k++) next[i + k] = clean[k];
      return next;
    });
    focusBox(i + clean.length);
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (digits[i]) {
        setAt(i, "");
      } else if (i > 0) {
        focusBox(i - 1);
        setAt(i - 1, "");
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusBox(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusBox(i + 1);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const clean = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LEN);
    if (!clean) return;
    e.preventDefault();
    setError("");
    const next = Array(LEN).fill("");
    for (let k = 0; k < clean.length; k++) next[k] = clean[k];
    setDigits(next);
    focusBox(clean.length);
  }

  function submit() {
    if (!/^\d{6}$/.test(code)) {
      setError(t("phoneVerify.err"));
      return;
    }
    setError("");
    setChecking(true);
    // Simulate server round-trip
    setTimeout(() => {
      setChecking(false);
      onVerified();
    }, 900);
  }

  // All six digits in (typed or pasted): check right away, no extra tap.
  useEffect(() => {
    if (code.length === LEN && !checking) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  return (
    <Card className="space-y-3 text-center short:space-y-2 short:p-3">
      <Mascot size={72} className="mx-auto tight:hidden" />
      <h2 className="text-2xl font-extrabold">{t("phoneVerify.title")}</h2>
      <p className="text-lg text-bark-500">
        {t("phoneVerify.sentTo")}
        <br />
        <span className="font-bold text-bark-700 break-all">{phone}</span>
      </p>
      <div className="flex justify-center gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={d}
            autoFocus={i === 0}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            aria-label={t("phoneVerify.boxLabel", { n: i + 1 })}
            className="h-16 w-full min-w-0 rounded-xl border-2 border-leaf-500 bg-leaf-50 text-center text-3xl font-extrabold outline-none focus:border-leaf-600 focus:bg-white"
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="text-lg font-bold text-red-700">
          {error}
        </p>
      )}
      <p className="flex items-center justify-center gap-1.5 rounded-xl bg-husk-100 px-3 py-2 text-base text-bark-500 short:py-1 short:text-sm">
        <Wrench size={16} className="shrink-0" />
        {t("phoneVerify.demoPre")}{" "}
        <span className="font-extrabold">123456</span> {t("phoneVerify.demoPost")}
      </p>
      <BigButton onClick={submit} disabled={checking || code.length < LEN}>
        <span className="inline-flex items-center justify-center gap-2">
          {checking ? t("phoneVerify.checking") : t("phoneVerify.confirm")}
          {!checking && <Check size={22} strokeWidth={3} />}
        </span>
      </BigButton>
      <button
        type="button"
        className="min-h-12 w-full text-lg font-bold text-leaf-700 underline"
        onClick={() => toast.show(t("phoneVerify.resendAlert"))}
      >
        {t("phoneVerify.resend")}
      </button>
    </Card>
  );
}
