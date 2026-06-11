import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BigButton, Card, Field, PageHeader, PhoneShell } from "../components/ui";
import EmailVerify from "../components/EmailVerify";
import { useApp } from "../context/AppContext";

export default function RegisterConsumer() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function submitForm() {
    if (!nickname.trim()) {
      setError("กรุณากรอกชื่อเล่นครับ");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("กรุณากรอกอีเมลให้ถูกต้องครับ");
      return;
    }
    setError("");
    setStep("verify");
  }

  function onVerified() {
    setUser({
      role: "consumer",
      firstName: nickname.trim(),
      email: email.trim(),
      plan: "consumer",
      createdAt: Date.now(),
    });
    navigate("/app", { replace: true });
  }

  return (
    <PhoneShell>
      <PageHeader
        title="สมัครสำหรับลูกค้า"
        backTo={step === "form" ? "/" : undefined}
      />
      <main className="flex-1 space-y-4 px-4 py-5">
        {step === "verify" ? (
          <>
            <EmailVerify email={email} onVerified={onVerified} />
            <button
              type="button"
              onClick={() => setStep("form")}
              className="min-h-12 w-full text-lg font-bold text-bark-500 underline"
            >
              ← แก้ไขข้อมูล
            </button>
          </>
        ) : (
          <Card className="space-y-4">
            <p className="text-lg text-bark-500">
              สมัครง่าย ๆ แค่ 2 ช่อง ใช้ฟรี 10 ลูกต่อสัปดาห์ 🍈
            </p>
            <Field
              label="ชื่อเล่น (ให้แอปเรียกคุณว่าอะไร)"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="ป้าแดง"
            />
            <Field
              label="อีเมล"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dang@email.com"
            />
            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                ⚠️ {error}
              </p>
            )}
            <BigButton onClick={submitForm}>ถัดไป: ยืนยันอีเมล →</BigButton>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
