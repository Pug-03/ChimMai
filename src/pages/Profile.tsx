import { useNavigate } from "react-router-dom";
import { AlertTriangle, MapPin, MapPinned, Sparkles, Star, Store, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import LanguageSwitcher from "../components/LanguageSwitcher";
import BottomNav from "../components/BottomNav";
import LotSummaryCard from "../components/LotSummaryCard";
import Mascot from "../components/Mascot";
import { useApp } from "../context/AppContext";
import { FREE_WEEKLY_LIMIT, TRIAL_LIMIT } from "../lib/types";
import { scansThisWeek } from "../lib/storage";
import { monthSummary } from "../lib/monthly";
import { outcomeAccuracy } from "../lib/outcome";
import { dateLocale } from "../i18n";

export default function Profile() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user, history, quota, logout } = useApp();
  if (!user) return null;

  const weekly = scansThisWeek(history);
  const accuracy = outcomeAccuracy(history);
  const month = monthSummary(history);
  const monthName = new Date().toLocaleDateString(dateLocale(i18n.language), { month: "long" });
  const planLabel = t(`plans.${user.plan}Label`);
  const planLimit =
    user.plan === "consumer"
      ? t("plans.consumerLimit", { count: FREE_WEEKLY_LIMIT })
      : t(`plans.${user.plan}Limit`);

  const limitTotal =
    user.plan === "trial"
      ? TRIAL_LIMIT
      : user.plan === "consumer"
        ? FREE_WEEKLY_LIMIT
        : null;
  const limitUsed = user.plan === "trial" ? history.length : weekly;
  const weeklyRemaining = Math.max(0, FREE_WEEKLY_LIMIT - weekly);
  const bonusRemaining = Math.max(0, (user.bonusQuota ?? 0) - (user.bonusUsed ?? 0));

  return (
    <PhoneShell>
      <PageHeader title={t("profile.title")} icon={<User size={24} />} right={<LanguageSwitcher tone="dark" />} />
      <main className="flex-1 min-h-0 space-y-2.5 overflow-y-auto px-4 pb-2 pt-3">
        {/* Identity */}
        <Card className="flex items-center gap-3">
          {user.shopPhoto ? (
            <img
              src={user.shopPhoto}
              alt={t("profile.shopAlt")}
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-leaf-300 object-cover"
            />
          ) : (
            <Mascot size={56} className="shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-2xl font-extrabold">
              {t("profile.name", { first: user.firstName, last: user.lastName ?? "" })}
            </div>
            {user.shopName && (
              <div className="flex items-center gap-1.5 text-lg text-bark-700">
                <Store size={18} className="shrink-0" /> {user.shopName}
              </div>
            )}
            <div className="truncate text-base text-bark-300">{user.phone}</div>
            {user.email && (
              <div className="truncate text-base text-bark-300">{user.email}</div>
            )}
            {user.shopLocation && (
              <div className="flex items-center gap-1.5 text-base text-bark-300">
                <MapPin size={16} className="shrink-0" /> {user.shopLocation}
              </div>
            )}
            {user.role === "middleman" && (
              <button
                type="button"
                onClick={() => navigate("/app/shop-location")}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-leaf-50 px-3 text-base font-bold text-leaf-800 active:bg-leaf-100"
              >
                <MapPinned size={18} className="shrink-0" />
                {user.shopCoords ? t("shopLocation.pinned") : t("shopLocation.edit")}
              </button>
            )}
            {user.commercialRegNo && (
              <div className="truncate text-base text-bark-300">
                {t("profile.commercialReg", { no: user.commercialRegNo })}
              </div>
            )}
          </div>
        </Card>

        {/* Plan */}
        <Card className="space-y-2">
          <h2 className="text-xl font-extrabold">{t("profile.planTitle")}</h2>
          <div className="flex items-center justify-between rounded-2xl bg-leaf-50 px-4 py-2.5">
            <span className="text-xl font-bold text-leaf-800">{planLabel}</span>
            <span className="rounded-full bg-leaf-600 px-3 py-1 text-base font-bold text-white">
              {planLimit}
            </span>
          </div>
          {user.plan === "consumer" ? (
            <BigButton
              variant="secondary"
              className="min-h-12 text-lg"
              onClick={() => navigate("/app/topup")}
            >
              <span className="inline-flex items-center justify-center gap-2">
                <Sparkles size={20} /> {t("topup.button")}
              </span>
            </BigButton>
          ) : (
            <>
              <BigButton
                variant="secondary"
                className="min-h-12 text-lg"
                onClick={() => navigate("/app/upgrade")}
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <Star size={20} /> {t("profile.upgrade")}
                </span>
              </BigButton>
              {user.plan !== "trial" && (
                <button
                  type="button"
                  onClick={() => navigate("/app/cancel")}
                  className="min-h-12 w-full text-center text-base font-bold text-bark-400 underline"
                >
                  {t("profile.cancelPackage")}
                </button>
              )}
            </>
          )}
        </Card>

        {/* Usage stats */}
        <Card className="space-y-2">
          <h2 className="text-xl font-extrabold">{t("profile.statsTitle")}</h2>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-husk-100 px-3 py-2">
              <div className="text-2xl font-extrabold text-bark-800">
                {history.length}
              </div>
              <div className="text-base text-bark-500">{t("profile.totalScans")}</div>
            </div>
            <div className="rounded-2xl bg-leaf-100 px-3 py-2">
              <div className="text-2xl font-extrabold text-leaf-800">
                {weekly}
              </div>
              <div className="text-base text-bark-500">{t("profile.thisWeek")}</div>
            </div>
          </div>

          {accuracy.rated > 0 && (
            <div className="flex items-center justify-between rounded-2xl bg-leaf-50 px-4 py-2">
              <span className="text-base font-bold text-bark-700">{t("outcome.accuracyTitle")}</span>
              <span className="text-base font-extrabold text-leaf-800">
                {t("outcome.accuracy", accuracy)}
              </span>
            </div>
          )}

          {limitTotal !== null && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-lg font-bold">
                <span>
                  {user.plan === "trial"
                    ? t("profile.quotaTrialLabel")
                    : t("profile.quotaWeeklyLabel")}
                </span>
                <span className={quota.blocked ? "text-red-600" : "text-leaf-700"}>
                  {t("profile.quotaCount", {
                    used: Math.min(limitUsed, limitTotal),
                    total: limitTotal,
                  })}
                </span>
              </div>
              <div className="h-4 overflow-hidden rounded-full bg-leaf-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    quota.blocked ? "bg-red-500" : "bg-leaf-600"
                  }`}
                  style={{
                    width: `${Math.min(100, (limitUsed / limitTotal) * 100)}%`,
                  }}
                />
              </div>
              {quota.blocked ? (
                <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                  <AlertTriangle size={20} className="shrink-0" />
                  {user.plan === "trial"
                    ? t("profile.quotaBlockedTrial")
                    : t("profile.quotaBlockedWeekly", { count: FREE_WEEKLY_LIMIT })}
                </p>
              ) : (
                <p className="text-lg text-bark-500">
                  {t("profile.remainingPre")}{" "}
                  <span className="font-extrabold text-leaf-700">
                    {user.plan === "consumer" ? weeklyRemaining : quota.remaining}
                  </span>{" "}
                  {t("profile.remainingPost")}
                  {user.plan === "consumer" ? t("profile.remainingWeek") : ""}
                </p>
              )}
              {user.plan === "consumer" && bonusRemaining > 0 && (
                <p className="flex items-center gap-2 rounded-xl bg-husk-100 px-3 py-2 text-lg font-bold text-bark-700">
                  <Sparkles size={18} className="shrink-0 text-husk-600" />
                  {t("profile.bonusCount", { count: bonusRemaining })}
                </p>
              )}
            </div>
          )}
        </Card>

        <LotSummaryCard title={t("monthly.title", { month: monthName })} summary={month}>
          <p className="flex flex-wrap justify-between gap-x-3 text-base text-bark-500">
            <span>{month.total === 0 ? t("monthly.empty") : t("monthly.previous", { count: month.previous })}</span>
            {month.lots > 0 && <span className="font-bold">{t("monthly.lots", { count: month.lots })}</span>}
          </p>
        </LotSummaryCard>

        <BigButton
          variant="danger"
          className="min-h-12 text-lg"
          onClick={() => {
            if (confirm(t("profile.logoutConfirm"))) {
              logout();
              navigate("/", { replace: true });
            }
          }}
        >
          {t("profile.logout")}
        </BigButton>
      </main>
      <BottomNav />
    </PhoneShell>
  );
}
