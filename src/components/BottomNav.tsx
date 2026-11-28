import { NavLink } from "react-router-dom";
import { ClipboardList, MapPinned, ScanSearch, Sparkles, User, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

const TABS: { to: string; labelKey: string; Icon: LucideIcon; end: boolean; feature?: boolean }[] = [
  { to: "/app", labelKey: "nav.analyze", Icon: ScanSearch, end: true },
  { to: "/app/history", labelKey: "nav.history", Icon: ClipboardList, end: false },
  { to: "/app/ask", labelKey: "nav.ask", Icon: Sparkles, end: false, feature: true },
  { to: "/app/shops", labelKey: "nav.shops", Icon: MapPinned, end: false },
  { to: "/app/profile", labelKey: "nav.profile", Icon: User, end: false },
];

/** Icon-only tab bar with large icons. The middle "Ask AI" tab is a raised,
 *  filled button so it stands out. Each tab keeps its name for screen readers
 *  (aria-label) and NavLink marks the current one with aria-current. */
export default function BottomNav() {
  const { t } = useTranslation();
  return (
    <nav className="sticky bottom-0 z-20 grid grid-cols-5 border-t-2 border-leaf-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      {TABS.map(({ to, labelKey, Icon, end, feature }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={t(labelKey)}
          title={t(labelKey)}
          className={({ isActive }) =>
            `flex min-h-[64px] items-center justify-center py-2 ${
              feature ? "" : isActive ? "text-leaf-700" : "text-bark-500"
            }`
          }
        >
          {({ isActive }) =>
            feature ? (
              <span
                className={`-mt-7 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white transition-colors ${
                  isActive ? "bg-leaf-800" : "bg-leaf-600"
                }`}
              >
                <Icon size={34} strokeWidth={2.25} aria-hidden="true" />
              </span>
            ) : (
              <span
                className={`flex h-12 w-14 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-leaf-100" : ""
                }`}
              >
                <Icon size={30} strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
              </span>
            )
          }
        </NavLink>
      ))}
    </nav>
  );
}
