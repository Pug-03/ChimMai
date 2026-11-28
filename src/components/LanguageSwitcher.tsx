import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../i18n";

// Popover is Baseline 2025; older phones (common with our older users) get
// the polyfill, loaded only when native support is missing.
if (!("popover" in HTMLElement.prototype)) {
  import("@oddbird/popover-polyfill");
}
const HAS_ANCHOR_POSITIONING = typeof CSS !== "undefined" && CSS.supports("anchor-name: --a");

/**
 * Round 文A button that drops down a menu of languages. `tone` adapts the
 * colours for the brown header ("dark") or light backgrounds.
 * Built on the Popover API (light dismiss, Esc, top layer); a radio-style menu.
 */
export default function LanguageSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { i18n, t } = useTranslation();
  const id = useId().replace(/:/g, "");
  const menuId = `lang-menu-${id}`;
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const keyboardOpen = useRef(false);
  const current = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];

  useEffect(() => {
    const m = menu.current;
    const btn = trigger.current;
    if (!m || !btn) return;
    const onToggle = (e: Event) => {
      const open = (e as ToggleEvent).newState === "open";
      btn.setAttribute("aria-expanded", String(open));
      if (!open) return;
      if (!HAS_ANCHOR_POSITIONING) {
        // Fallback placement: under the button, right-aligned, kept on screen.
        const r = btn.getBoundingClientRect();
        m.style.top = `${r.bottom + 8}px`;
        m.style.left = `${Math.max(8, r.right - m.offsetWidth)}px`;
      }
      // Keyboard opens move into the menu, on the current language.
      if (keyboardOpen.current) m.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
      keyboardOpen.current = false;
    };
    m.addEventListener("toggle", onToggle);
    return () => m.removeEventListener("toggle", onToggle);
  }, []);

  function choose(code: string) {
    i18n.changeLanguage(code);
    // Let the moved check mark show for a moment before closing.
    setTimeout(() => {
      menu.current?.hidePopover();
      trigger.current?.focus({ preventScroll: true });
    }, 250);
  }

  function onMenuKey(e: KeyboardEvent<HTMLDivElement>) {
    const items = [...(menu.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const to =
      e.key === "ArrowDown" ? (i + 1) % items.length
      : e.key === "ArrowUp" ? (i - 1 + items.length) % items.length
      : e.key === "Home" ? 0
      : e.key === "End" ? items.length - 1
      : -1;
    if (to < 0) return;
    e.preventDefault();
    items[to].focus();
  }

  const triggerCls =
    tone === "dark"
      ? "bg-white/15 text-white ring-2 ring-white/70 active:bg-white/30"
      : "bg-white text-leaf-700 ring-2 ring-leaf-500 shadow-sm active:bg-leaf-50";

  return (
    <>
      <button
        ref={trigger}
        type="button"
        {...({ popovertarget: menuId } as object)}
        aria-haspopup="menu"
        aria-expanded="false"
        aria-label={`${t("lang.switch")}: ${current.name}`}
        title={t("lang.switch")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") keyboardOpen.current = true;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            keyboardOpen.current = true;
            if (menu.current?.matches(":popover-open")) menu.current.querySelector<HTMLButtonElement>("button")?.focus();
            else trigger.current?.click();
          }
        }}
        onPointerDown={() => (keyboardOpen.current = false)}
        className={`ds-lang-trigger flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${triggerCls}`}
        style={{ anchorName: `--lang-${id}` } as object}
      >
        <Languages size={26} strokeWidth={2.2} aria-hidden="true" />
      </button>

      <div
        ref={menu}
        id={menuId}
        {...({ popover: "auto" } as object)}
        role="menu"
        aria-label={t("lang.switch")}
        onKeyDown={onMenuKey}
        className="ds-lang-menu"
        style={{ positionAnchor: `--lang-${id}` } as object}
      >
        <div role="group" aria-label={t("lang.switch")}>
          {LANGUAGES.map((l, i) => (
            <button
              key={l.code}
              style={{ "--i": i } as object}
              type="button"
              role="menuitemradio"
              aria-checked={l.code === current.code}
              lang={l.code}
              onClick={() => choose(l.code)}
            >
              {l.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
