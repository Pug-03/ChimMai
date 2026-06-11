import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";

interface ToastItem {
  id: number;
  msg: string;
}

const ToastCtx = createContext<{ show: (msg: string) => void } | null>(null);

/** Lightweight, auto-dismissing confirmation toasts so users get clear
 *  feedback that an action (photo taken, recording saved…) succeeded. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const show = useCallback((msg: string) => {
    const id = ++idRef.current;
    setItems((prev) => [...prev, { id, msg }]);
    setTimeout(
      () => setItems((prev) => prev.filter((t) => t.id !== id)),
      2200
    );
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] mx-auto flex max-w-md flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="flex items-center gap-2 rounded-full bg-leaf-700 px-5 py-3 text-lg font-bold text-white shadow-xl"
          >
            <Check size={20} strokeWidth={3} className="shrink-0" />
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
