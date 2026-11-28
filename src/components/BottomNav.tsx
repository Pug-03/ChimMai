import { useEffect, useState, type CSSProperties } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ClipboardList, MapPinned, ScanSearch, Sparkles, User, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

// Ask-AI first, the scanner in the middle (thumb's natural reach).
const TABS: { to: string; labelKey: string; Icon: LucideIcon; end: boolean }[] = [
  { to: "/app/ask", labelKey: "nav.ask", Icon: Sparkles, end: false },
  { to: "/app/history", labelKey: "nav.history", Icon: ClipboardList, end: false },
  { to: "/app", labelKey: "nav.analyze", Icon: ScanSearch, end: true },
  { to: "/app/shops", labelKey: "nav.shops", Icon: MapPinned, end: false },
  { to: "/app/profile", labelKey: "nav.profile", Icon: User, end: false },
];

/** Every page mounts its own tab bar, so remember where the bubble was last
 *  shown; a fresh bar starts there and then glides to the new tab. */
let lastShown = -1;

/**
 * Icon-only tab bar. A golden bubble slides under the open tab, the white bar
 * keeps a curved notch around it, and that tab's icon rises into the bubble.
 * The bar reserves its own headroom so the bubble never covers page content.
 * Tab names stay available to screen readers (aria-label); NavLink sets aria-current.
 */
export default function BottomNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const active = TABS.findIndex((tab) =>
    tab.end ? pathname === tab.to : pathname === tab.to || pathname.startsWith(`${tab.to}/`),
  );
  const [shown, setShown] = useState(() => (lastShown >= 0 ? lastShown : active));
  useEffect(() => {
    lastShown = active;
    // Two frames: let the starting position paint, then move so it transitions.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShown(active));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [active]);

  const at = Math.max(shown, 0);
  const style = {
    "--tab": at,
    "--notch-x": `${(at + 0.5) * (100 / TABS.length)}%`,
  } as CSSProperties;

  return (
    <nav className={`ds-tabbar ${shown < 0 ? "ds-tabbar--none" : ""}`} style={style}>
      <div className="ds-tabbar__shadow" aria-hidden="true">
        <div className="ds-tabbar__bar" />
      </div>
      <div className="ds-tabbar__track" aria-hidden="true">
        <span className="ds-tabbar__bubble" />
      </div>
      <div className="ds-tabbar__tabs">
        {TABS.map(({ to, labelKey, Icon, end }, i) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={t(labelKey)}
            title={t(labelKey)}
            // The raised look follows the animated position, not the route, so
            // the old icon sinks while the new one rises.
            className={`ds-tabbar__tab ${i === shown ? "is-active" : ""}`}
          >
            <Icon className="ds-tabbar__icon" size={30} strokeWidth={i === shown ? 2.4 : 2} aria-hidden="true" />
            {/* The open tab names itself under its raised bubble. */}
            <span className="ds-tabbar__label" aria-hidden="true">
              {t(labelKey)}
            </span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
