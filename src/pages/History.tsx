import { Link } from "react-router-dom";
import { ChevronRight, ClipboardList } from "lucide-react";
import { PageHeader, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import Mascot from "../components/Mascot";
import { useApp } from "../context/AppContext";
import { ripenessDotClass } from "../lib/mockAi";

export default function History() {
  const { history } = useApp();

  return (
    <PhoneShell>
      <PageHeader title="ประวัติการวิเคราะห์" icon={<ClipboardList size={24} />} />
      <main className="flex-1 space-y-3 px-4 pb-28 pt-4">
        {history.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <Mascot size={130} mood="thinking" />
            <p className="text-xl font-bold text-bark-500">
              ยังไม่มีประวัติเลยครับ
            </p>
            <Link
              to="/app"
              className="rounded-2xl bg-leaf-600 px-6 py-4 text-xl font-bold text-white shadow-md active:bg-leaf-700"
            >
              ไปวิเคราะห์ลูกแรกกัน
            </Link>
          </div>
        ) : (
          history.map((r) => (
            <Link
              key={r.id}
              to={`/app/analysis/${r.id}`}
              className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-md transition-transform active:scale-[0.98]"
            >
              {r.photos.body ? (
                <img
                  src={r.photos.body}
                  alt="รูปทุเรียน"
                  className="h-20 w-20 shrink-0 rounded-2xl border-2 border-leaf-200 object-cover"
                />
              ) : (
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-leaf-100">
                  <Mascot size={56} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xl font-extrabold">
                  <span
                    className={`h-3 w-3 shrink-0 rounded-full ${ripenessDotClass(
                      r.result.ripenessPercent
                    )}`}
                  />
                  {r.result.ripenessLabel}
                </div>
                <div className="text-lg text-bark-700">
                  ความสุก {r.result.ripenessPercent}%
                </div>
                <div className="text-base text-bark-300">
                  {new Date(r.createdAt).toLocaleString("th-TH", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </div>
              </div>
              <ChevronRight className="shrink-0 text-bark-300" size={26} />
            </Link>
          ))
        )}
      </main>
      <BottomNav />
    </PhoneShell>
  );
}
