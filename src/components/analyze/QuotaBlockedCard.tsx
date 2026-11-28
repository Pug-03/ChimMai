import { AlertTriangle, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card } from "../ui";
import { FREE_WEEKLY_LIMIT, type Plan } from "../../lib/types";

/** Banner shown when the user's analysis quota is exhausted. */
export default function QuotaBlockedCard({
  plan,
  onTopUp,
  onSeeDetails,
}: {
  plan?: Plan;
  onTopUp: () => void;
  onSeeDetails: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-3 border-2 border-red-200 bg-red-50 text-center">
      <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-red-600">
        <AlertTriangle size={24} /> {t("analyze.quotaTitle")}
      </p>
      <p className="text-lg text-bark-700">
        {plan === "trial" ? t("analyze.quotaTrial") : t("analyze.quotaWeekly", { count: FREE_WEEKLY_LIMIT })}
      </p>
      {plan === "consumer" ? (
        <BigButton onClick={onTopUp}>
          <span className="inline-flex items-center justify-center gap-2">
            <Sparkles size={22} /> {t("topup.button")}
          </span>
        </BigButton>
      ) : (
        <BigButton variant="secondary" onClick={onSeeDetails}>
          {t("analyze.quotaCta")}
        </BigButton>
      )}
    </Card>
  );
}
