import { useNavigate } from "react-router-dom";
import { Camera, ChevronRight, ShoppingCart, Store, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Mascot from "../components/Mascot";
import { PhoneShell } from "../components/ui";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <PhoneShell>
      <main className="flex flex-1 flex-col items-center px-5 pb-8 pt-6 text-center">
        <Mascot size={280} className="animate-bob" />
        <h1 className="mt-4 text-4xl font-extrabold text-leaf-800">
          DurianSense
        </h1>
        <p className="mt-3 text-xl leading-relaxed text-bark-700">
          {t("landing.tagline")}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-lg font-bold text-leaf-700">
          <span className="inline-flex items-center gap-1.5">
            <Camera size={22} /> {t("landing.photo")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Volume2 size={22} /> {t("landing.knock")}
          </span>
          <span className="text-bark-500">{t("landing.instant")}</span>
        </div>

        <h2 className="mb-4 mt-10 text-2xl font-extrabold text-bark-800">
          {t("landing.whoAreYou")}
        </h2>

        <div className="w-full space-y-4">
          <button
            type="button"
            onClick={() => navigate("/register/middleman")}
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-leaf-500 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
              <Store size={44} strokeWidth={1.8} />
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
            className="flex w-full items-center gap-4 rounded-3xl border-4 border-husk-400 bg-white p-5 text-left shadow-lg transition-transform active:scale-[0.98]"
          >
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-husk-100 text-husk-600">
              <ShoppingCart size={42} strokeWidth={1.8} />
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

        <p className="mt-8 text-base text-bark-300">
          {t("landing.pickRole")}
        </p>
        <div className="mt-6 flex justify-center opacity-60 hover:opacity-100 transition-opacity duration-200">
          <LanguageSwitcher />
        </div>
      </main>
    </PhoneShell>
  );
}
