import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

/** Large, high-contrast primary button — sized for older users.
 *  `size="md"` (48px) is for secondary actions inside cards. */
export function BigButton({
  variant = "primary",
  size = "lg",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "lg" | "md";
}) {
  const styles: Record<string, string> = {
    primary:
      "bg-leaf-600 text-white active:bg-leaf-700 disabled:bg-leaf-200 disabled:text-leaf-700/50",
    secondary:
      "bg-husk-300 text-bark-800 active:bg-husk-400 disabled:opacity-50",
    danger: "bg-red-600 text-white active:bg-red-700 disabled:opacity-50",
    outline:
      "bg-white text-leaf-700 border-3 border-leaf-500 active:bg-leaf-50 disabled:opacity-50",
  };
  return (
    <button
      type="button"
      className={`w-full rounded-2xl px-5 font-bold shadow-md transition-colors ${
        size === "md" ? "min-h-12 text-lg" : "min-h-16 text-xl"
      } ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Page header with a large back button. */
export function PageHeader({
  title,
  icon,
  backTo,
  onBack,
  right,
}: {
  title: string;
  icon?: ReactNode;
  backTo?: string | -1;
  /** Custom back handler; takes precedence over `backTo` when provided. */
  onBack?: () => void;
  right?: ReactNode;
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-leaf-600 px-3 py-3 text-white shadow-md short:py-1.5">
      {(onBack || backTo !== undefined) && (
        <button
          type="button"
          aria-label={t("ui.back")}
          onClick={() =>
            onBack ? onBack() : backTo === -1 ? navigate(-1) : navigate(backTo!)
          }
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20 active:bg-white/35"
        >
          <ArrowLeft size={26} strokeWidth={2.5} />
        </button>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {/* leading-[2.4rem] gives Thai stacked vowels (e.g. ◌ู) room so the
          truncate overflow:hidden doesn't clip the bottom of the glyph. */}
      <h1 className="min-w-0 flex-1 truncate text-2xl font-extrabold leading-[2.4rem]">
        {title}
      </h1>
      {right && <span className="shrink-0">{right}</span>}
    </header>
  );
}

/** Card container with the app's rounded friendly look. */
export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`rounded-3xl bg-white p-4 shadow-md ${className}`}>
      {children}
    </div>
  );
}

/** Labeled text input with big touch target. */
export function Field({
  label,
  optional,
  invalid,
  errorId,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  optional?: boolean;
  /** Marks the field as the one the form error is about (red border, aria-invalid). */
  invalid?: boolean;
  /** id of the element holding the error message, read out with the field. */
  errorId?: string;
}) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  // Take the user straight to the field that needs fixing.
  useEffect(() => {
    if (invalid) input.current?.focus();
  }, [invalid]);
  return (
    <label className="block">
      <span className="mb-1 block text-lg font-bold text-bark-700">
        {label}
        {optional && (
          <span className="ml-2 rounded-full bg-husk-100 px-2 py-0.5 text-sm font-semibold text-bark-500">
            {t("ui.optional")}
          </span>
        )}
      </span>
      <input
        ref={input}
        className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-xl outline-none ${
          invalid ? "border-red-600 bg-red-50 focus:border-red-700" : "border-leaf-500 focus:border-leaf-700"
        }`}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        {...rest}
      />
    </label>
  );
}

/** Centered max-width shell that behaves as a fixed phone frame: it fills the
    viewport height and clips overflow so the header and bottom nav stay pinned
    while only the page's <main> scrolls (and only when content can't fit). */
export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-cream shadow-2xl md:my-6 md:h-[calc(100dvh-3rem)] md:rounded-[2rem] md:ring-1 md:ring-bark-800/10">
      {children}
    </div>
  );
}
