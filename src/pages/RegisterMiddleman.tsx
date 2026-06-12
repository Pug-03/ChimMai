import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  RefreshCw,
  Store,
} from "lucide-react";
import { BigButton, Card, Field, PageHeader, PhoneShell } from "../components/ui";
import Stepper, { MIDDLEMAN_STEPS } from "../components/Stepper";
import EmailVerify from "../components/EmailVerify";
import { fileToThumbnail } from "../lib/storage";
import { saveDraft } from "../lib/draft";

export default function RegisterMiddleman() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [shopPhoto, setShopPhoto] = useState<string | undefined>();
  const [shopLocation, setShopLocation] = useState("");
  const [commercialRegNo, setCommercialRegNo] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPhotoPicked(file: File | undefined) {
    if (!file) return;
    try {
      setShopPhoto(await fileToThumbnail(file, 720));
    } catch {
      setError("ไม่สามารถอ่านรูปได้ ลองรูปอื่นนะครับ");
    }
  }

  function submitForm() {
    if (!firstName.trim() || !lastName.trim()) {
      setError("กรุณากรอกชื่อและนามสกุลครับ");
      return;
    }
    if (!shopName.trim()) {
      setError("กรุณากรอกชื่อร้านครับ");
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
    saveDraft({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      shopName: shopName.trim(),
      email: email.trim(),
      shopPhoto,
      shopLocation: shopLocation.trim() || undefined,
      commercialRegNo: commercialRegNo.trim() || undefined,
    });
    navigate("/register/middleman/package");
  }

  return (
    <PhoneShell>
      <PageHeader
        title="สมัครสำหรับพ่อค้าคนกลาง"
        icon={<Store size={24} />}
        backTo={step === "form" ? "/" : undefined}
      />
      <Stepper steps={MIDDLEMAN_STEPS} current={step === "form" ? 0 : 1} />
      <main className="flex-1 space-y-4 px-4 py-5">
        {step === "verify" ? (
          <>
            <EmailVerify email={email} onVerified={onVerified} />
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> แก้ไขข้อมูล
            </button>
          </>
        ) : (
          <Card className="space-y-4">
            <p className="text-lg text-bark-500">
              กรอกข้อมูลร้านของคุณ ใช้เวลาไม่ถึง 2 นาที
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="ชื่อ"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="สมชาย"
              />
              <Field
                label="นามสกุล"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="ใจดี"
              />
            </div>
            <Field
              label="ชื่อร้าน"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="ร้านทุเรียนลุงสมชาย"
            />
            <Field
              label="อีเมล"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="DurianSense@email.com"
            />

            {/* Shop photo upload with preview */}
            <div>
              <span className="mb-1.5 block text-lg font-bold text-bark-700">
                รูปหน้าร้าน
                <span className="ml-2 rounded-full bg-husk-100 px-2 py-0.5 text-sm font-semibold text-bark-500">
                  ไม่บังคับ
                </span>
              </span>
              <p className="mb-1.5 text-base text-bark-500">
                ถ้าไม่มีหน้าร้าน ไม่ต้องอัปโหลดก็ได้ครับ
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPhotoPicked(e.target.files?.[0])}
              />
              {shopPhoto ? (
                <div className="space-y-2">
                  <img
                    src={shopPhoto}
                    alt="รูปหน้าร้านของคุณ"
                    className="h-44 w-full rounded-2xl border-2 border-leaf-200 object-cover"
                  />
                  <BigButton
                    variant="outline"
                    className="min-h-12 text-lg"
                    onClick={() => fileRef.current?.click()}
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <RefreshCw size={20} /> เปลี่ยนรูป
                    </span>
                  </BigButton>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-3 border-dashed border-leaf-400 bg-leaf-50 text-lg font-bold text-leaf-700 active:bg-leaf-100"
                >
                  <Camera size={44} strokeWidth={1.8} />
                  แตะเพื่อถ่าย/เลือกรูปหน้าร้าน
                </button>
              )}
            </div>

            <Field
              label="ที่ตั้งร้าน"
              optional
              value={shopLocation}
              onChange={(e) => setShopLocation(e.target.value)}
              placeholder="ตลาดไท จ.ปทุมธานี"
            />
            <Field
              label="เลขทะเบียนพาณิชย์"
              optional
              inputMode="numeric"
              value={commercialRegNo}
              onChange={(e) => setCommercialRegNo(e.target.value)}
              placeholder="0123456789012"
            />

            {error && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                <AlertTriangle size={20} className="shrink-0" /> {error}
              </p>
            )}

            <BigButton onClick={submitForm}>
              <span className="inline-flex items-center justify-center gap-2">
                ถัดไป : ยืนยันอีเมล <ArrowRight size={22} />
              </span>
            </BigButton>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
