import { useNavigate } from "react-router-dom";
import Mascot from "../components/Mascot";
import { PhoneShell } from "../components/ui";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PhoneShell>
      <main className="flex flex-1 flex-col items-center px-5 pb-8 pt-10 text-center">
        <Mascot size={180} className="animate-bob" />
        <h1 className="mt-4 text-4xl font-extrabold text-leaf-800">
          DurianSense
        </h1>
        <p className="mt-3 text-xl leading-relaxed text-bark-700">
          ผู้ช่วยตรวจความสุกทุเรียน
          <br />
          ถ่ายรูป 🍈 เคาะฟังเสียง 🔊 รู้ผลทันที
        </p>

        <h2 className="mb-4 mt-10 text-2xl font-extrabold text-bark-800">
          คุณคือใคร?
        </h2>

        <div className="w-full space-y-4">
          <button
            type="button"
            onClick={() => navigate("/register/middleman")}
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-leaf-500 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-5xl">
              🧑‍🌾
            </span>
            <span>
              <span className="block text-2xl font-extrabold text-leaf-800">
                พ่อค้าแม่ค้าคนกลาง
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                รับซื้อ–ขายส่งทุเรียนจากสวน
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/register/consumer")}
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-husk-400 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-husk-100 text-5xl">
              🛒
            </span>
            <span>
              <span className="block text-2xl font-extrabold text-bark-700">
                ลูกค้าทั่วไป
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                อยากซื้อ–ขายทุเรียนให้ได้ลูกที่ใช่
              </span>
            </span>
          </button>
        </div>

        <p className="mt-8 text-base text-bark-300">
          เลือกบทบาทเพื่อเริ่มต้นใช้งาน 🍈
        </p>
      </main>
    </PhoneShell>
  );
}
