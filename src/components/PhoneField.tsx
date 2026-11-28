import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import TH from "country-flag-icons/react/3x2/TH";
import CN from "country-flag-icons/react/3x2/CN";
import MY from "country-flag-icons/react/3x2/MY";
import VN from "country-flag-icons/react/3x2/VN";
import SG from "country-flag-icons/react/3x2/SG";
import ID from "country-flag-icons/react/3x2/ID";
import PH from "country-flag-icons/react/3x2/PH";
import MM from "country-flag-icons/react/3x2/MM";
import LA from "country-flag-icons/react/3x2/LA";
import KH from "country-flag-icons/react/3x2/KH";
import { COUNTRIES, countryByCode } from "../lib/countries";

// Flag components carry the library's own prop type (`FlagComponent`), which
// isn't assignable to React's SVGProps — index them as their own type instead.
const FLAGS: Record<string, typeof TH> = {
  TH, CN, MY, VN, SG, ID, PH, MM, LA, KH,
};

/** Rounded country flag, sized to the 3:2 SVG aspect. */
function Flag({ code }: { code: string }) {
  const Svg = FLAGS[code];
  if (!Svg) return null;
  return (
    <Svg
      aria-hidden
      className="h-5 w-[1.875rem] shrink-0 rounded-[3px] object-cover ring-1 ring-bark-800/10"
    />
  );
}

/**
 * Phone-number field with an attached country picker. The country button
 * shows the dial code (e.g. "+66") so it's clear which country the number
 * belongs to; tapping it opens a big-touch list of country names + codes.
 */
export default function PhoneField({
  label,
  country,
  onCountryChange,
  invalid,
  errorId,
  ...inputProps
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  country: string;
  onCountryChange: (code: string) => void;
  invalid?: boolean;
  errorId?: string;
}) {
  const { t } = useTranslation();
  const inputId = useId();
  const numberInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (invalid) numberInput.current?.focus();
  }, [invalid]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selected = countryByCode(country);

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    // A div, not a <label>: the label points at the number input only, so
    // tapping it focuses the number instead of opening the country list.
    <div className="block">
      <label htmlFor={inputId} className="mb-1 block text-lg font-bold text-bark-700">
        {label}
      </label>
      <div ref={wrapRef} className="relative">
        <div className="flex items-stretch gap-2">
          {/* Country selector */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-label={`${t("phoneField.countryAria")}: ${t(
              `countries.${selected.code}`,
            )} ${selected.dial}`}
            className="flex shrink-0 items-center gap-1.5 rounded-2xl border-2 border-leaf-500 bg-white px-3 py-3 text-xl font-bold text-bark-700 outline-none focus:border-leaf-500"
          >
            <Flag code={selected.code} />
            <span className="text-bark-600">{selected.dial}</span>
            <ChevronDown
              size={20}
              className={`text-leaf-500 transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>
          {/* Number input */}
          <input
            ref={numberInput}
            id={inputId}
            type="tel"
            inputMode="tel"
            className={`w-full min-w-0 rounded-2xl border-2 bg-white px-4 py-3 text-xl outline-none ${
              invalid ? "border-red-600 bg-red-50 focus:border-red-700" : "border-leaf-500 focus:border-leaf-700"
            }`}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            {...inputProps}
          />
        </div>

        {open && (
          <ul
            role="listbox"
            aria-label={t("phoneField.countryAria")}
            className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-2xl border-2 border-leaf-200 bg-white py-1 shadow-xl"
          >
            {COUNTRIES.map((c) => {
              const active = c.code === country;
              return (
                <li key={c.code} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      onCountryChange(c.code);
                      setOpen(false);
                    }}
                    className={`flex min-h-14 w-full items-center gap-3 px-4 text-left text-lg active:bg-leaf-50 ${
                      active ? "bg-leaf-50 font-bold text-leaf-800" : "text-bark-700"
                    }`}
                  >
                    <Check
                      size={20}
                      className={`shrink-0 text-leaf-600 ${active ? "" : "invisible"}`}
                      aria-hidden
                    />
                    <Flag code={c.code} />
                    <span className="flex-1">{t(`countries.${c.code}`)}</span>
                    <span className="shrink-0 font-bold text-bark-600">
                      {c.dial}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
