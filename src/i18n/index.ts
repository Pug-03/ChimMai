import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import th from "./locales/th";
import en from "./locales/en";
import zh from "./locales/zh";

export const LANGUAGES = [
  { code: "th", label: "ไทย", name: "ภาษาไทย" },
  { code: "en", label: "EN", name: "English" },
  { code: "zh", label: "中文", name: "中文" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

const STORAGE_KEY = "duriansense.lang";

function initialLang(): LangCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch {
    /* ignore */
  }
  return "th";
}

i18n.use(initReactI18next).init({
  resources: {
    th: { translation: th },
    en: { translation: en },
    zh: { translation: zh },
  },
  lng: initialLang(),
  fallbackLng: "th",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* ignore */
  }
  if (typeof document !== "undefined") document.documentElement.lang = lng;
});
if (typeof document !== "undefined") document.documentElement.lang = i18n.language;

/** BCP-47 tag for Intl/date formatting in the current language. */
export function dateLocale(lng: string): string {
  if (lng === "en") return "en-US";
  if (lng === "zh") return "zh-CN";
  return "th-TH";
}

export default i18n;
