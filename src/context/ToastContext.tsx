import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Check, XCircle } from "lucide-react";

export type ToastKind = "success" | "warning" | "error";

interface ToastItem {
  id: number;
  msg: string;
  kind: ToastKind;
}

const ToastCtx = createContext<{ show: (msg: string, kind?: ToastKind) => void } | null>(null);

// Older readers need longer on problems than on confirmations.
const DURATION: Record<ToastKind, number> = { success: 3000, warning: 5000, error: 5500 };

const STYLE: Record<ToastKind, string> = {
  success: "bg-leaf-700 text-white",
  warning: "bg-husk-300 text-bark-800",
  error: "bg-red-700 text-white",
};

const ICON = { success: Check, warning: AlertTriangle, error: XCircle };

/**
 * One toast at a time, just above the tab bar where it can't hide headers or
 * step titles. A newer toast replaces the current one; tap it to dismiss.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<ToastItem | null>(null);
  const idRef = useRef(0);
  const timer = useRef<number>();

  const show = useCallback((msg: string, kind: ToastKind = "success") => {
    setItem({ id: ++idRef.current, msg, kind });
  }, []);

  useEffect(() => {
    if (!item) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setItem(null), DURATION[item.kind]);
    return () => window.clearTimeout(timer.current);
  }, [item]);

  const Icon = item ? ICON[item.kind] : Check;

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      {/* Live region stays mounted so screen readers announce each message. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-[60] mx-auto flex max-w-md justify-center px-4"
        // Clears the tab bar plus the analyse wizard's Back/Next bar above it.
        style={{ bottom: "calc(184px + env(safe-area-inset-bottom, 0px))" }}
      >
        {item && (
          <button
            key={item.id}
            type="button"
            onClick={() => setItem(null)}
            className={`ds-toast pointer-events-auto flex min-h-12 max-w-full items-center gap-2.5 rounded-2xl px-5 py-3 text-left text-lg font-bold leading-snug shadow-xl ${STYLE[item.kind]}`}
          >
            <Icon size={22} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
            {item.msg}
          </button>
        )}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
