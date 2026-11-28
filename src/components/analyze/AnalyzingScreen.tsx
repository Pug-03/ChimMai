import { useTranslation } from "react-i18next";
import Mascot from "../Mascot";
import { PhoneShell } from "../ui";

/** Full-screen "AI is thinking" state shown while an analysis runs. */
export default function AnalyzingScreen() {
  const { t } = useTranslation();
  return (
    <PhoneShell>
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <Mascot size={150} mood="thinking" className="animate-bob" />
        <h2 className="text-3xl font-extrabold text-leaf-800">{t("analyze.analyzingTitle")}</h2>
        <p className="text-xl text-bark-500">{t("analyze.analyzingSub")}</p>
        <div className="flex gap-3">
          <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
          <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
          <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
        </div>
      </main>
    </PhoneShell>
  );
}
