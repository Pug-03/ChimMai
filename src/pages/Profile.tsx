import { useNavigate } from "react-router-dom";
import { AlertTriangle, MapPin, Star, Store, User } from "lucide-react";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import Mascot from "../components/Mascot";
import { useApp } from "../context/AppContext";
import { FREE_WEEKLY_LIMIT, PLAN_INFO, TRIAL_LIMIT } from "../lib/types";
import { scansThisWeek } from "../lib/storage";

export default function Profile() {
  const navigate = useNavigate();
  const { user, history, quota, logout } = useApp();
  if (!user) return null;

  const weekly = scansThisWeek(history);
  const plan = PLAN_INFO[user.plan];

  const limitTotal =
    user.plan === "trial"
      ? TRIAL_LIMIT
      : user.plan === "consumer"
        ? FREE_WEEKLY_LIMIT
        : null;
  const limitUsed = user.plan === "trial" ? history.length : weekly;

  return (
    <PhoneShell>
      <PageHeader title="โปรไฟล์ของฉัน" icon={<User size={24} />} />
      <main className="flex-1 space-y-4 px-4 py-4">
        {/* Identity */}
        <Card className="flex items-center gap-4">
          {user.shopPhoto ? (
            <img
              src={user.shopPhoto}
              alt="รูปหน้าร้าน"
              className="h-20 w-20 shrink-0 rounded-2xl border-2 border-leaf-300 object-cover"
            />
          ) : (
            <Mascot size={72} className="shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-2xl font-extrabold">
              คุณ{user.firstName} {user.lastName ?? ""}
            </div>
            {user.shopName && (
              <div className="flex items-center gap-1.5 text-lg text-bark-700">
                <Store size={18} className="shrink-0" /> {user.shopName}
              </div>
            )}
            <div className="truncate text-base text-bark-300">{user.email}</div>
          </div>
        </Card>

        {/* Plan */}
        <Card className="space-y-2">
          <h2 className="text-xl font-extrabold">แพ็กเกจปัจจุบัน</h2>
          <div className="flex items-center justify-between rounded-2xl bg-leaf-50 px-4 py-3">
            <span className="text-xl font-bold text-leaf-800">{plan.label}</span>
            <span className="rounded-full bg-leaf-600 px-3 py-1 text-base font-bold text-white">
              {plan.limitText}
            </span>
          </div>
          {(user.plan === "trial" || user.plan === "consumer") && (
            <BigButton
              variant="secondary"
              className="min-h-13 text-lg"
              onClick={() =>
                alert("โหมดทดลอง: ระบบอัปเกรดแพ็กเกจจะเปิดให้ใช้เร็ว ๆ นี้")
              }
            >
              <span className="inline-flex items-center justify-center gap-2">
                <Star size={20} /> อัปเกรดแพ็กเกจ
              </span>
            </BigButton>
          )}
        </Card>

        {/* Usage stats */}
        <Card className="space-y-3">
          <h2 className="text-xl font-extrabold">สถิติการใช้งาน</h2>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-husk-100 p-4">
              <div className="text-4xl font-extrabold text-bark-800">
                {history.length}
              </div>
              <div className="text-lg text-bark-500">สแกนทั้งหมด</div>
            </div>
            <div className="rounded-2xl bg-leaf-100 p-4">
              <div className="text-4xl font-extrabold text-leaf-800">
                {weekly}
              </div>
              <div className="text-lg text-bark-500">สัปดาห์นี้</div>
            </div>
          </div>

          {limitTotal !== null && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-lg font-bold">
                <span>
                  {user.plan === "trial"
                    ? "โควต้าทดลองใช้"
                    : "โควต้าสัปดาห์นี้"}
                </span>
                <span className={quota.blocked ? "text-red-600" : "text-leaf-700"}>
                  {Math.min(limitUsed, limitTotal)}/{limitTotal} ลูก
                </span>
              </div>
              <div className="h-5 overflow-hidden rounded-full bg-leaf-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    quota.blocked ? "bg-red-500" : "bg-leaf-600"
                  }`}
                  style={{
                    width: `${Math.min(100, (limitUsed / limitTotal) * 100)}%`,
                  }}
                />
              </div>
              {quota.blocked ? (
                <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                  <AlertTriangle size={20} className="shrink-0" />
                  {user.plan === "trial"
                    ? "ใช้สิทธิ์ทดลองครบแล้ว อัปเกรดเพื่อวิเคราะห์ต่อ"
                    : "ครบ 10 ลูกแล้ว เริ่มนับใหม่ทุกวันจันทร์"}
                </p>
              ) : (
                <p className="text-lg text-bark-500">
                  เหลืออีก{" "}
                  <span className="font-extrabold text-leaf-700">
                    {quota.remaining}
                  </span>{" "}
                  ลูก{user.plan === "consumer" ? " ในสัปดาห์นี้" : ""}
                </p>
              )}
            </div>
          )}
        </Card>

        {user.shopLocation && (
          <Card>
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <MapPin size={22} /> ที่ตั้งร้าน
            </h2>
            <p className="mt-1 text-lg text-bark-700">{user.shopLocation}</p>
            {user.commercialRegNo && (
              <p className="mt-1 text-base text-bark-300">
                ทะเบียนพาณิชย์: {user.commercialRegNo}
              </p>
            )}
          </Card>
        )}

        <BigButton
          variant="danger"
          className="min-h-14 text-lg"
          onClick={() => {
            if (confirm("ออกจากระบบและล้างข้อมูลทดลองทั้งหมด?")) {
              logout();
              navigate("/", { replace: true });
            }
          }}
        >
          ออกจากระบบ
        </BigButton>
        <div className="h-2" />
      </main>
      <BottomNav />
    </PhoneShell>
  );
}
