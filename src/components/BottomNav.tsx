import { NavLink } from "react-router-dom";
import { ClipboardList, ScanSearch, User, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

const TABS: { to: string; labelKey: string; Icon: LucideIcon; end: boolean }[] = [
  { to: "/app", labelKey: "nav.analyze", Icon: ScanSearch, end: true },
  { to: "/app/history", labelKey: "nav.history", Icon: ClipboardList, end: false },
  { to: "/app/profile", labelKey: "nav.profile", Icon: User, end: false },
];

export default function BottomNav() {
  const { t } = useTranslation();
  return (
    <nav className="sticky bottom-0 z-20 grid grid-cols-3 border-t-2 border-leaf-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      {TABS.map(({ to, labelKey, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex min-h-16 flex-col items-center justify-center gap-0.5 py-1.5 text-base font-bold ${
              isActive ? "text-leaf-700" : "text-bark-300"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-10 w-14 items-center justify-center rounded-full ${
                  isActive ? "bg-leaf-100" : ""
                }`}
              >
                <Icon size={26} strokeWidth={isActive ? 2.5 : 2} />
              </span>
              {t(labelKey)}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
