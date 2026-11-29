import { useNavigate } from "react-router-dom";
import {
  Camera,
  ChevronRight,
  LogIn,
  ShoppingCart,
  Store,
  Volume2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Mascot from "../components/Mascot";
import { PhoneShell } from "../components/ui";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <PhoneShell>
      <main className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-center">
        <div className="flex w-full justify-end">
          <LanguageSwitcher />
        </div>

        {/* Hero: the mascot is sized by screen height so the page never needs
            scrolling; auto margins share any spare height evenly. */}
        <div className="my-auto flex flex-col items-center py-2">
          <Mascot
            fill
            className="animate-bob h-[clamp(4.5rem,18dvh,18rem)] w-auto shrink tight:h-[13dvh] [@media(max-height:600px)]:hidden"
          />
          <h1 className="mt-2 text-[clamp(1.875rem,5.5dvh,3rem)] font-extrabold leading-tight text-leaf-800">
            ChimMai
          </h1>
          <p className="text-[clamp(1.25rem,3dvh,1.6rem)] leading-snug text-bark-700">
            {t("landing.tagline")}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 tight:hidden text-[clamp(1.125rem,2.6dvh,1.4rem)] font-bold text-leaf-700">
            <span className="inline-flex items-center gap-1.5">
              <Camera size={22} /> {t("landing.photo")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Volume2 size={22} /> {t("landing.knock")}
            </span>
            <span className="text-bark-500">{t("landing.instant")}</span>
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-bark-800">
          {t("landing.whoAreYou")}
        </h2>
        <p className="mb-2 text-base font-bold text-leaf-700 short:hidden">
          {t("landing.pricingHint")}
        </p>

        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={() => navigate("/register/middleman")}
            className="flex w-full items-center gap-3 rounded-3xl border-4 border-leaf-500 bg-white p-3 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
              <Store size={34} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold leading-snug text-leaf-800 short:text-xl">
                {t("landing.middleman")}
              </span>
              <span className="block text-lg leading-snug text-bark-500">
                {t("landing.middlemanDesc")}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-leaf-500" size={28} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/register/consumer")}
            className="flex w-full items-center gap-3 rounded-3xl border-4 border-husk-400 bg-white p-3 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-husk-100 text-husk-600">
              <ShoppingCart size={32} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold leading-snug text-bark-700 short:text-xl">
                {t("landing.consumer")}
              </span>
              <span className="block text-lg leading-snug text-bark-500">
                {t("landing.consumerDesc")}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-husk-600" size={28} />
          </button>
        </div>

        {/* Returning users: one line, always on screen. */}
        <div className="mt-auto flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-husk-200 pt-3">
          <span className="text-lg text-bark-500">
            {t("landing.haveAccount")}
          </span>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-3 border-leaf-500 bg-white px-5 text-xl font-bold text-leaf-700 shadow-sm active:bg-leaf-50"
          >
            <LogIn size={22} /> {t("landing.login")}
          </button>
        </div>
      </main>
    </PhoneShell>
  );
}
