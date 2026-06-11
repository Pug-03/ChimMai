import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/app", label: "วิเคราะห์", icon: "🔍", end: true },
  { to: "/app/history", label: "ประวัติ", icon: "📋", end: false },
  { to: "/app/profile", label: "โปรไฟล์", icon: "👤", end: false },
];

export default function BottomNav() {
  return (
    <nav className="sticky bottom-0 z-20 grid grid-cols-3 border-t-2 border-leaf-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `flex min-h-18 flex-col items-center justify-center gap-0.5 py-2 text-base font-bold ${
              isActive ? "text-leaf-700" : "text-bark-300"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-10 w-14 items-center justify-center rounded-full text-2xl ${
                  isActive ? "bg-leaf-100" : ""
                }`}
              >
                {tab.icon}
              </span>
              {tab.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
