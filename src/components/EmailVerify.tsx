import { useState } from "react";
import { Check, Wrench } from "lucide-react";
import { BigButton, Card } from "./ui";
import Mascot from "./Mascot";

/**
 * Mocked email verification: any 6-digit code is accepted
 * (the demo code 123456 is shown on screen).
 */
export default function EmailVerify({
  email,
  onVerified,
}: {
  email: string;
  onVerified: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  function submit() {
    if (!/^\d{6}$/.test(code)) {
      setError("กรุณากรอกรหัส 6 หลักครับ");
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

  return (
    <Card className="space-y-4 text-center">
      <Mascot size={90} className="mx-auto" />
      <h2 className="text-2xl font-extrabold">ยืนยันอีเมลของคุณ</h2>
      <p className="text-lg text-bark-500">
        เราส่งรหัส 6 หลักไปที่
        <br />
        <span className="font-bold text-bark-700 break-all">{email}</span>
      </p>
      <input
        inputMode="numeric"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        placeholder="______"
        aria-label="รหัสยืนยัน 6 หลัก"
        className="w-full rounded-2xl border-2 border-leaf-300 bg-leaf-50 py-4 text-center text-4xl font-extrabold tracking-[0.4em] outline-none focus:border-leaf-600"
      />
      {error && <p className="text-lg font-bold text-red-600">{error}</p>}
      <p className="flex items-center justify-center gap-1.5 rounded-xl bg-husk-100 px-3 py-2 text-base text-bark-500">
        <Wrench size={16} className="shrink-0" />
        โหมดทดลอง: ใช้รหัส <span className="font-extrabold">123456</span> ได้เลย
      </p>
      <BigButton onClick={submit} disabled={checking || code.length < 6}>
        <span className="inline-flex items-center justify-center gap-2">
          {checking ? "กำลังตรวจสอบ..." : "ยืนยันรหัส"}
          {!checking && <Check size={22} strokeWidth={3} />}
        </span>
      </BigButton>
      <button
        type="button"
        className="min-h-12 w-full text-lg font-bold text-leaf-700 underline"
        onClick={() => alert("ส่งรหัสใหม่แล้ว (โหมดทดลอง: ใช้ 123456)")}
      >
        ส่งรหัสอีกครั้ง
      </button>
    </Card>
  );
}
