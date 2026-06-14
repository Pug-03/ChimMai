import { useNavigate } from "react-router-dom";
import { Camera, ChevronRight, LogIn, ShoppingCart, Store, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Mascot from "../components/Mascot";
import { PhoneShell } from "../components/ui";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <PhoneShell>
      <main className="flex min-h-0 flex-1 flex-col items-center overflow-x-hidden overflow-y-auto px-5 pb-3 pt-8 text-center">
        <Mascot fill className="animate-bob h-auto w-[90%] shrink-0" />
        <h1 className="mt-1 text-4xl font-extrabold text-leaf-800">
          DurianSense
        </h1>
        <p className="mt-1 text-xl leading-relaxed text-bark-700">
          {t("landing.tagline")}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg font-bold text-leaf-700">
          <span className="inline-flex items-center gap-1.5">
            <Camera size={22} /> {t("landing.photo")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Volume2 size={22} /> {t("landing.knock")}
          </span>
          <span className="text-bark-500">{t("landing.instant")}</span>
        </div>

        <h2 className="mb-2 mt-4 text-2xl font-extrabold text-bark-800">
          {t("landing.whoAreYou")}
        </h2>

        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={() => navigate("/register/middleman")}
            className="flex w-full items-center gap-3 rounded-3xl border-4 border-leaf-500 bg-white p-4 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
              <Store size={38} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold text-leaf-800">
                {t("landing.middleman")}
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                {t("landing.middlemanDesc")}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-leaf-400" size={28} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/register/consumer")}
            className="flex w-full items-center gap-3 rounded-3xl border-4 border-husk-400 bg-white p-4 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-husk-100 text-husk-600">
              <ShoppingCart size={36} strokeWidth={1.8} />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-extrabold text-bark-700">
                {t("landing.consumer")}
              </span>
              <span className="mt-1 block text-lg text-bark-500">
                {t("landing.consumerDesc")}
              </span>
            </span>
            <ChevronRight className="shrink-0 text-husk-500" size={28} />
          </button>
        </div>

        <p className="mt-3 text-base text-bark-300">
          {t("landing.pickRole")}
        </p>

        <div className="mt-3 w-full border-t border-husk-200 pt-3">
          <p className="text-lg text-bark-500">{t("landing.haveAccount")}</p>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-3 border-leaf-500 bg-white px-6 py-2.5 text-xl font-bold text-leaf-700 shadow-sm active:bg-leaf-50"
          >
            <LogIn size={22} /> {t("landing.login")}
          </button>
        </div>
        <div className="mt-3 flex justify-center opacity-60 hover:opacity-100 transition-opacity duration-200">
          <LanguageSwitcher />
        </div>
      </main>
    </PhoneShell>
  );
}
