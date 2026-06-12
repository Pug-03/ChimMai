import { Navigate, useNavigate } from "react-router-dom";
import { Calendar, Flame, Gift, Package, Star, type LucideIcon } from "lucide-react";
import { PageHeader, PhoneShell } from "../components/ui";
import Stepper, { MIDDLEMAN_STEPS } from "../components/Stepper";
import { clearDraft, loadDraft, saveDraft } from "../lib/draft";
import { useApp } from "../context/AppContext";
import type { Plan } from "../lib/types";

const PACKAGES: {
  plan: Plan;
  title: string;
  price: string;
  detail: string;
  Icon: LucideIcon;
  highlight?: boolean;
}[] = [
  {
    plan: "trial",
    title: "ทดลองใช้ฟรี",
    price: "ทดลองใช้ฟรี",
    detail: "วิเคราะห์ทุเรียนได้ 5 ลูก",
    Icon: Gift,
  },
  {
    plan: "month1",
    title: "แพ็กเกจ 1 เดือน",
    price: "299 บาท",
    detail: "วิเคราะห์ไม่จำกัด 30 วัน",
    Icon: Calendar,
  },
  {
    plan: "month2",
    title: "แพ็กเกจ 2 เดือน",
    price: "499 บาท",
    detail: "วิเคราะห์ไม่จำกัด 60 วัน • เฉลี่ยเดือนละ 250 บาท",
    Icon: Star,
    highlight: true,
  },
];

export default function PackageSelect() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const draft = loadDraft();

  // Guard: if someone lands here without registering, send them back.
  if (!draft) {
    return <Navigate to="/register/middleman" replace />;
  }

  function choose(plan: Plan) {
    const d = { ...draft!, plan };
    if (plan === "trial") {
      // Free trial: no payment — create the account and enter the app.
      setUser({
        role: "middleman",
        firstName: d.firstName,
        lastName: d.lastName,
        shopName: d.shopName,
        email: d.email,
        shopPhoto: d.shopPhoto,
        shopLocation: d.shopLocation,
        commercialRegNo: d.commercialRegNo,
        plan: "trial",
        createdAt: Date.now(),
      });
      clearDraft();
      navigate("/app", { replace: true });
    } else {
      saveDraft(d);
      navigate("/register/middleman/payment");
    }
  }

  return (
    <PhoneShell>
      <PageHeader title="เลือกแพ็กเกจ" icon={<Package size={24} />} backTo={-1} />
      <Stepper steps={MIDDLEMAN_STEPS} current={2} />
      <main className="flex-1 space-y-4 px-4 py-5">
        <p className="text-center text-xl font-bold text-bark-700">
          สวัสดีคุณ{draft.firstName} เลือกแพ็กเกจที่ใช่สำหรับร้านของคุณ
        </p>
        {PACKAGES.map((p) => (
          <button
            key={p.plan}
            type="button"
            onClick={() => choose(p.plan)}
            className={`relative w-full rounded-3xl border-4 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98] ${
              p.highlight ? "border-husk-400 bg-husk-50" : "border-leaf-200"
            }`}
          >
            {p.highlight && (
              <span className="absolute -top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-1.5 text-base font-extrabold text-white shadow-md">
                <Flame size={18} /> โปรโมชั่นคุ้มสุด!
              </span>
            )}
            <div className="flex items-center gap-4">
              <span
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
                  p.highlight ? "bg-husk-200 text-husk-600" : "bg-leaf-100 text-leaf-700"
                }`}
              >
                <p.Icon size={34} strokeWidth={1.8} />
              </span>
              <div className="flex-1">
                <div className="text-2xl font-extrabold text-bark-800">
                  {p.title}
                </div>
                <div className="mt-0.5 text-lg text-bark-500">{p.detail}</div>
              </div>
            </div>
            <div
              className={`mt-3 rounded-2xl py-2.5 text-center text-2xl font-extrabold ${
                p.highlight
                  ? "bg-husk-300 text-bark-800"
                  : "bg-leaf-600 text-white"
              }`}
            >
              {p.price}
            </div>
          </button>
        ))}
      </main>
    </PhoneShell>
  );
}
