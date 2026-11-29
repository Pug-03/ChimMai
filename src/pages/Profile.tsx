import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, LogOut, MapPinned, Sparkles, Star, Store, Target, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import ConfirmDialog from "../components/ConfirmDialog";
import LanguageSwitcher from "../components/LanguageSwitcher";
import LotSummaryCard from "../components/LotSummaryCard";
import Mascot from "../components/Mascot";
import { useApp } from "../context/AppContext";
import { dateLocale } from "../i18n";
import { monthSummary } from "../lib/monthly";
import { outcomeAccuracy } from "../lib/outcome";
import { scansThisWeek } from "../lib/storage";
import { FREE_WEEKLY_LIMIT, TRIAL_LIMIT } from "../lib/types";

/** Account at a glance: who you are, your plan and what's left, this month's checks. */
export default function Profile() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user, history, quota, logout } = useApp();
  const logoutDialog = useRef<HTMLDialogElement>(null);
  if (!user) return null;

  const isMerchant = user.role === "middleman";
  const weekly = scansThisWeek(history);
  const accuracy = outcomeAccuracy(history);
  const month = monthSummary(history);
  const monthName = new Date().toLocaleDateString(dateLocale(i18n.language), { month: "long" });
  const planLimit =
    user.plan === "consumer" ? t("plans.consumerLimit", { count: FREE_WEEKLY_LIMIT }) : t(`plans.${user.plan}Limit`);

  // Only the free trial and the free consumer plan have a quota to show.
  const limitTotal = user.plan === "trial" ? TRIAL_LIMIT : user.plan === "consumer" ? FREE_WEEKLY_LIMIT : null;
  const limitUsed = user.plan === "trial" ? history.length : weekly;
  const remaining = user.plan === "consumer" ? Math.max(0, FREE_WEEKLY_LIMIT - weekly) : quota.remaining;
  const bonusRemaining = Math.max(0, (user.bonusQuota ?? 0) - (user.bonusUsed ?? 0));
  const contact = [user.phone, user.email].filter(Boolean).join(" · ");

  return (
    <PhoneShell>
      <PageHeader title={t("profile.title")} icon={<User size={24} />} right={<LanguageSwitcher tone="dark" />} />

      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-2 pt-2.5 tight:space-y-2 tight:pt-2">
        {/* Who */}
        <section className="flex items-center gap-3 px-1">
          {user.shopPhoto ? (
            <img
              src={user.shopPhoto}
              alt={t("profile.shopAlt")}
              className="h-14 w-14 shrink-0 rounded-2xl border-2 border-leaf-300 object-cover short:hidden"
            />
          ) : (
            <Mascot size={56} className="shrink-0 short:hidden" />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-2xl font-extrabold leading-tight">
              {t("profile.name", { first: user.firstName, last: user.lastName ?? "" })}
            </h2>
            {user.shopName && (
              <p className="flex items-center gap-1.5 truncate text-lg font-bold text-bark-700">
                <Store size={18} className="shrink-0" aria-hidden="true" /> {user.shopName}
              </p>
            )}
            <p className="truncate text-base text-bark-500">{contact}</p>
          </div>
        </section>

        {/* Plan — the one thing to act on */}
        <Card className="space-y-3 tight:space-y-2 tight:p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold leading-tight text-leaf-800">
              <span className="sr-only">{t("profile.planTitle")}: </span>
              {t(`plans.${user.plan}Label`)}
            </h2>
            <span className="rounded-full bg-leaf-600 px-3 py-1 text-base font-bold text-white">{planLimit}</span>
          </div>

          {limitTotal !== null && (
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-base font-bold">
                <span>{user.plan === "trial" ? t("profile.quotaTrialLabel") : t("profile.quotaWeeklyLabel")}</span>
                <span className={quota.blocked ? "text-red-700" : "text-leaf-700"}>
                  {quota.blocked
                    ? t("profile.quotaCount", { used: Math.min(limitUsed, limitTotal), total: limitTotal })
                    : t("profile.leftCount", { count: remaining })}
                </span>
              </div>
              <div
                className="h-3.5 overflow-hidden rounded-full bg-leaf-100"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={limitTotal}
                aria-valuenow={Math.min(limitUsed, limitTotal)}
                aria-label={user.plan === "trial" ? t("profile.quotaTrialLabel") : t("profile.quotaWeeklyLabel")}
              >
                <div
                  className={`h-full rounded-full ${quota.blocked ? "bg-red-600" : "bg-leaf-600"}`}
                  style={{ width: `${Math.min(100, (limitUsed / limitTotal) * 100)}%` }}
                />
              </div>
              {quota.blocked ? (
                <p className="flex items-center gap-2 text-base font-bold text-red-700">
                  <AlertTriangle size={18} className="shrink-0" />
                  {user.plan === "trial"
                    ? t("profile.quotaBlockedTrial")
                    : t("profile.quotaBlockedWeekly", { count: FREE_WEEKLY_LIMIT })}
                </p>
              ) : (
                bonusRemaining > 0 && (
                  <p className="text-base font-bold text-husk-600">{t("profile.bonusCount", { count: bonusRemaining })}</p>
                )
              )}
            </div>
          )}

          {user.plan === "consumer" ? (
            <BigButton variant="secondary" size="md" onClick={() => navigate("/app/topup")}>
              <span className="inline-flex items-center justify-center gap-2">
                <Sparkles size={20} /> {t("topup.button")}
              </span>
            </BigButton>
          ) : (
            <div className="flex items-center gap-2">
              <BigButton variant="secondary" size="md" onClick={() => navigate("/app/upgrade")}>
                <span className="inline-flex items-center justify-center gap-2">
                  <Star size={20} className="shrink-0" />
                  <span className="whitespace-nowrap">{t("profile.upgradeShort")}</span>
                </span>
              </BigButton>
              {user.plan !== "trial" && (
                <button
                  type="button"
                  onClick={() => navigate("/app/cancel")}
                  className="min-h-12 shrink-0 px-2 text-base font-bold text-bark-600 underline"
                >
                  {t("profile.cancelPackage")}
                </button>
              )}
            </div>
          )}
        </Card>

        {accuracy.rated > 0 && (
          <p className="flex items-center gap-2 rounded-2xl bg-leaf-50 px-4 py-2.5 text-base">
            <Target size={18} className="shrink-0 text-leaf-700" aria-hidden="true" />
            <span className="font-bold text-bark-700">{t("outcome.accuracyTitle")}</span>
            <span className="ml-auto text-right font-extrabold text-leaf-800">{t("outcome.accuracy", accuracy)}</span>
          </p>
        )}

        <LotSummaryCard title={t("monthly.title", { month: monthName })} summary={month}>
          <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-base text-bark-500">
            <span className="short:hidden">{month.total === 0 ? t("monthly.empty") : t("monthly.previous", { count: month.previous })}</span>
            {month.lots > 0 && <span className="font-bold">{t("monthly.lots", { count: month.lots })}</span>}
            <span className="font-bold text-bark-700 short:hidden">
              {t("profile.totalShort")} {history.length} · {t("profile.weekShort")} {weekly}
            </span>
          </p>
        </LotSummaryCard>

        {/* Account actions */}
        <div className={`grid gap-2 ${isMerchant ? "grid-cols-2" : ""}`}>
          {isMerchant && (
            <button
              type="button"
              onClick={() => navigate("/app/shop-location")}
              className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-white px-2 text-base font-bold leading-tight text-leaf-800 shadow-sm ring-1 ring-leaf-200 active:bg-leaf-50"
            >
              <MapPinned size={20} className="shrink-0" />
              {user.shopCoords ? t("shopLocation.pinned") : t("shopLocation.edit")}
            </button>
          )}
          <button
            type="button"
            onClick={() => logoutDialog.current?.showModal()}
            className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl px-2 text-base font-bold text-red-700 ring-1 ring-red-200 active:bg-red-50"
          >
            <LogOut size={20} className="shrink-0" /> {t("profile.logout")}
          </button>
        </div>
      </main>

      <ConfirmDialog
        ref={logoutDialog}
        title={t("profile.logoutTitle")}
        cancelLabel={t("profile.logoutCancel")}
        confirmLabel={t("profile.logout")}
        danger
        onConfirm={() => {
          logout();
          navigate("/", { replace: true });
        }}
      >
        {t("profile.logoutBody")}
      </ConfirmDialog>

      <BottomNav />
    </PhoneShell>
  );
}

