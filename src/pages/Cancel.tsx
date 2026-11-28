import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertTriangle, Ban } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { saveCancelFeedback } from "../lib/storage";

/** Cancellation reasons, listed point by point. "other" reveals a free-text box. */
const REASONS = [
  "expensive",
  "rarely",
  "features",
  "accuracy",
  "competitor",
  "other",
] as const;
type Reason = (typeof REASONS)[number];

/** Cancel a merchant's paid package. We ask for a reason first (to improve the
 *  product), then drop the account back to the free trial tier. */
export default function Cancel() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, setUser } = useApp();
  const toast = useToast();
  const [reason, setReason] = useState<Reason | null>(null);
  const [detail, setDetail] = useState("");
  const [error, setError] = useState(false);

  // Only paid merchants can cancel a package.
  if (!user || user.role !== "middleman" || user.plan === "trial") {
    return <Navigate to="/app" replace />;
  }

  function confirm() {
    if (!reason) {
      setError(true);
      return;
    }
    saveCancelFeedback({
      reason,
      detail: reason === "other" ? detail.trim() || undefined : undefined,
      plan: user!.plan,
      createdAt: Date.now(),
    });
    setUser({ ...user!, plan: "trial" });
    toast.show(t("cancel.success"));
    navigate("/app/profile", { replace: true });
  }

  return (
    <PhoneShell>
      <PageHeader
        title={t("cancel.title")}
        icon={<Ban size={24} />}
        backTo={-1}
      />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3 short:space-y-2">
        <p className="text-lg font-bold text-bark-700 short:hidden">
          {t("cancel.intro")}
        </p>

        <Card className="space-y-2 p-3">
          <div
            className="grid grid-cols-2 gap-2"
            role="radiogroup"
            aria-label={t("cancel.intro")}
          >
            {REASONS.map((r) => {
              const selected = reason === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setReason(r);
                    setError(false);
                  }}
                  className={`flex min-h-14 w-full items-center gap-2 rounded-2xl border-2 px-2.5 py-2 text-left short:min-h-12 short:py-1 active:scale-[0.99] ${
                    selected
                      ? "border-leaf-600 bg-leaf-50"
                      : "border-leaf-200 bg-husk-50"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      selected ? "border-leaf-600" : "border-bark-500"
                    }`}
                  >
                    {selected && (
                      <span className="h-3 w-3 rounded-full bg-leaf-600" />
                    )}
                  </span>
                  <span className="text-base font-bold leading-snug text-bark-800">
                    {t(`cancel.reason_${r}`)}
                  </span>
                </button>
              );
            })}
          </div>

          {reason === "other" && (
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={t("cancel.otherPlaceholder")}
              rows={3}
              className="w-full rounded-2xl border-2 border-leaf-500 bg-white px-4 py-3 text-lg outline-none focus:border-leaf-700"
            />
          )}

          {error && (
            <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-700">
              <AlertTriangle size={20} className="shrink-0" />{" "}
              {t("cancel.errPickReason")}
            </p>
          )}
        </Card>

        <p className="flex items-start gap-2 rounded-2xl bg-husk-100 px-4 py-3 text-base text-bark-600 short:py-2">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-husk-600" />
          {t("cancel.note")}
        </p>

        {/* Keeping the plan is the easy, prominent choice; cancelling stays clear but quieter. */}
        <BigButton onClick={() => navigate(-1)}>{t("cancel.keep")}</BigButton>
        <button
          type="button"
          onClick={confirm}
          aria-disabled={!reason}
          aria-describedby={!reason ? "cancel-pick-first" : undefined}
          className={`min-h-12 w-full rounded-2xl border-2 bg-white text-lg font-bold ${
            reason
              ? "border-red-600 text-red-700 active:bg-red-50"
              : "border-bark-300 text-bark-500"
          }`}
        >
          {t("cancel.confirm")}
        </button>
        {!reason && (
          <p
            id="cancel-pick-first"
            className="-mt-1 text-center text-base text-bark-500"
          >
            {t("cancel.pickFirst")}
          </p>
        )}
      </main>
    </PhoneShell>
  );
}
