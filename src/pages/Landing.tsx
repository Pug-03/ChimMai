import { useNavigate } from "react-router-dom";
import { Camera, ChevronRight, ShoppingCart, Store, Volume2 } from "lucide-react";
import Mascot from "../components/Mascot";
import { PhoneShell } from "../components/ui";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PhoneShell>
      <main className="flex flex-1 flex-col items-center px-5 pb-8 pt-10 text-center">
        <Mascot size={280} className="animate-bob" />
        <h1 className="mt-4 text-4xl font-extrabold text-leaf-800">
          DurianSense
        </h1>
        <p className="mt-3 text-xl leading-relaxed text-bark-700">
          ผู้ช่วยตรวจความสุกทุเรียน
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg font-bold text-leaf-700">
          <span className="inline-flex items-center gap-1.5">
            <Camera size={22} /> ถ่ายรูป
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Volume2 size={22} /> เคาะฟังเสียง
          </span>
          <span className="text-bark-500">รู้ผลทันที</span>
        </div>

        <h2 className="mb-4 mt-10 text-2xl font-extrabold text-bark-800">
          คุณคือใคร?
        </h2>

        <div className="w-full space-y-4">
          <button
            type="button"
            onClick={() => navigate("/register/middleman")}
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-leaf-500 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
              <Store size={44} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold text-leaf-800">
                พ่อค้าแม่ค้าคนกลาง
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                รับซื้อ–ขายส่งทุเรียนจากสวน
              </span>
            </span>
            <ChevronRight className="shrink-0 text-leaf-400" size={28} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/register/consumer")}
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-husk-400 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-husk-100 text-husk-600">
              <ShoppingCart size={42} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold text-bark-700">
                ลูกค้าทั่วไป
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                อยากซื้อ–ขายทุเรียนให้ได้ลูกที่ใช่
              </span>
            </span>
            <ChevronRight className="shrink-0 text-husk-500" size={28} />
          </button>
        </div>

        <p className="mt-8 text-base text-bark-300">
          เลือกบทบาทเพื่อเริ่มต้นใช้งาน
        </p>
      </main>
    </PhoneShell>
  );
}
