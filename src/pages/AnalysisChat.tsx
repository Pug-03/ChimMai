import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Lightbulb,
  ScanSearch,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Volume2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import MicButton from "../components/MicButton";
import { useSpeechInput } from "../hooks/useSpeechInput";
import { useToast } from "../context/ToastContext";
import { BigButton, PageHeader, PhoneShell } from "../components/ui";
import CertificateButton from "../components/CertificateButton";
import { ChatBubble, TypingBubble } from "../components/ChatBubbles";
import Mascot from "../components/Mascot";
import OutcomeCard from "../components/OutcomeCard";
import ReminderCard from "../components/ReminderCard";
import { useApp } from "../context/AppContext";
import { dateLocale } from "../i18n";
import { durianChat } from "../lib/ai";
import { loadActiveLot } from "../lib/lots";
import { ripenessHex } from "../lib/mockAi";
import type { AnalysisRecord } from "../lib/types";

/** One analysed durian: the verdict first, then follow-up actions; chat lives in its own tab. */
export default function AnalysisChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { history } = useApp();
  const record = history.find((r) => r.id === id);
  const [tab, setTab] = useState<"result" | "ask">("result");

  if (!record) {
    return (
      <PhoneShell>
        <PageHeader
          title={t("analysisChat.notFoundTitle")}
          backTo="/app/history"
        />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <Mascot size={120} mood="thinking" />
          <p className="text-xl text-bark-500">{t("analysisChat.notFound")}</p>
          <BigButton onClick={() => navigate("/app")}>
            {t("analysisChat.backHome")}
          </BigButton>
        </main>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <PageHeader
        title={t("analysisChat.resultTitle")}
        icon={<ScanSearch size={24} />}
        backTo={-1}
        right={<CertificateButton record={record} inHeader />}
      />

      {/* Result / Ask AI */}
      <div
        role="tablist"
        aria-label={t("analysisChat.resultTitle")}
        className="grid grid-cols-2 gap-1 bg-cream px-4 pt-2.5"
      >
        {(["result", "ask"] as const).map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-lg font-bold transition-colors ${
              tab === key
                ? "bg-leaf-600 text-white shadow-sm"
                : "bg-leaf-50 text-leaf-800"
            }`}
          >
            {key === "ask" && <Sparkles size={18} aria-hidden="true" />}
            {key === "result"
              ? t("analysisChat.tabResult")
              : t("analysisChat.tabAsk")}
          </button>
        ))}
      </div>

      {tab === "result" ? (
        <ResultTab record={record} />
      ) : (
        <AskTab record={record} />
      )}
    </PhoneShell>
  );
}

/** Ring gauge showing the ripeness percentage in its band colour. */
function RipenessRing({ percent }: { percent: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg
      viewBox="0 0 72 72"
      className="h-[76px] w-[76px] shrink-0 tight:h-16 tight:w-16"
      aria-hidden="true"
    >
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        strokeWidth="8"
        className="stroke-leaf-100"
      />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        stroke={ripenessHex(percent)}
        strokeDasharray={`${(percent / 100) * c} ${c}`}
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="36"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-bark-800 font-extrabold"
        fontSize="17"
      >
        {percent}%
      </text>
    </svg>
  );
}

function ResultTab({ record }: { record: AnalysisRecord }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { result } = record;
  const inActiveLot = !!record.lot && record.lot === loadActiveLot();

  const facts = [
    {
      Icon: ShieldCheck,
      label: t("analysisChat.factAuthenticity"),
      value: result.isRealDurian
        ? t("analysisChat.authentic", { pct: result.realConfidence })
        : t("analysisChat.notAuthentic", { pct: result.realConfidence }),
    },
    {
      Icon: Volume2,
      label: t("analysisChat.factKnock"),
      value: result.knockNote,
    },
    {
      Icon: Lightbulb,
      label: t("analysisChat.factAdvice"),
      value: result.suggestion,
    },
  ];

  return (
    <>
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-4 pt-3 short:space-y-2 short:pt-2">
        {/* Verdict first */}
        <section
          className="rounded-3xl bg-white p-4 shadow-md"
          aria-label={t("analysisChat.resultTitle")}
        >
          <div className="flex items-center gap-3">
            <RipenessRing percent={result.ripenessPercent} />
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-bark-500">
                {t("analysisChat.ripenessOf")}
              </p>
              <p className="text-2xl font-extrabold leading-tight text-bark-800">
                {result.ripenessLabel}
              </p>
              <p className="mt-0.5 text-lg font-bold leading-snug text-leaf-700">
                {result.daysToEat}
              </p>
              {record.variety && (
                <span className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-leaf-50 px-2.5 py-0.5 text-base font-bold text-leaf-800">
                  <Sprout size={16} aria-hidden="true" />
                  <span className="sr-only">{t("variety.fact")}: </span>
                  <span>{t(`variety.${record.variety}.name`)}</span>
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 tight:hidden">
            {[record.photos.stem, record.photos.body, record.photos.bottom]
              .filter(Boolean)
              .map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={
                    [
                      t("analysisChat.altStem"),
                      t("analysisChat.altBody"),
                      t("analysisChat.altBottom"),
                    ][i]
                  }
                  className="h-10 w-10 rounded-xl border-2 border-husk-100 object-cover short:hidden"
                />
              ))}
          </div>
          {!record.outcome && <ReminderCard record={record} inline />}
        </section>

        {/* Details fold away so the verdict and next steps fit on screen. */}
        <details className="ds-more rounded-3xl bg-white px-4 py-1 shadow-md">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-lg font-bold text-leaf-800">
            {t("analysisChat.details")}
          </summary>
          <div className="grid gap-2 pb-3 pt-1">
            <div className="flex gap-2 [@media(min-height:761px)]:hidden">
              {[record.photos.stem, record.photos.body, record.photos.bottom]
                .filter(Boolean)
                .map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={
                      [
                        t("analysisChat.altStem"),
                        t("analysisChat.altBody"),
                        t("analysisChat.altBottom"),
                      ][i]
                    }
                    className="h-14 w-14 rounded-xl border-2 border-husk-100 object-cover "
                  />
                ))}
            </div>
            <p className="text-base text-bark-500">
              {t("analysisChat.checkedAt", {
                when: new Date(record.createdAt).toLocaleString(
                  dateLocale(i18n.language),
                  {
                    dateStyle: "medium",
                    timeStyle: "short",
                  },
                ),
              })}
            </p>
            {facts.map(({ Icon, label, value }) => (
              <div key={label} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-base font-bold text-bark-500">
                    {label}
                  </div>
                  <div className="text-base leading-snug text-bark-800">
                    {value}
                  </div>
                </div>
              </div>
            ))}
            {record.audio && (
              <audio src={record.audio} controls className="mt-1 h-10 w-full" />
            )}
          </div>
        </details>

        <OutcomeCard record={record} />
      </main>

      {/* The next step is always in reach, whatever is scrolled above. */}
      <div className="border-t-2 border-leaf-100 bg-cream px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <BigButton onClick={() => navigate("/app")}>
          <span className="inline-flex items-center justify-center gap-2">
            <ScanSearch size={24} />{" "}
            {inActiveLot ? t("lot.next") : t("analysisChat.checkNext")}
          </span>
        </BigButton>
      </div>
    </>
  );
}

function AskTab({ record }: { record: AnalysisRecord }) {
  const { t } = useTranslation();
  const { user, updateRecord } = useApp();
  const [input, setInput] = useState("");
  const { i18n } = useTranslation();
  const voice = useSpeechInput(i18n.language, setInput);
  const toast = useToast();
  // Say why the mic stopped (no permission / heard nothing) instead of silently resetting.
  useEffect(() => {
    if (voice.error)
      toast.show(
        voice.error === "not-allowed" ? t("voice.denied") : t("voice.error"),
        "warning",
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.error]);
  const [aiTyping, setAiTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const quick =
    user?.role === "middleman"
      ? [
          t("analysisChat.quickMerchant1"),
          t("analysisChat.quickMerchant2"),
          t("analysisChat.quickMerchant3"),
        ]
      : [
          t("analysisChat.quickConsumer1"),
          t("analysisChat.quickConsumer2"),
          t("analysisChat.quickConsumer3"),
        ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [record.chat.length, aiTyping]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || aiTyping) return;
    setInput("");
    const prior = [...record.chat];
    updateRecord(record.id, (r) => ({
      ...r,
      chat: [...r.chat, { from: "user" as const, text: q, time: Date.now() }],
    }));
    setAiTyping(true);
    // Real AI reply when the backend is configured, otherwise the local mock.
    const reply = await durianChat(q, record.result, prior);
    updateRecord(record.id, (r) => ({
      ...r,
      chat: [...r.chat, { from: "ai" as const, text: reply, time: Date.now() }],
    }));
    setAiTyping(false);
  }

  return (
    <>
      <main
        className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3"
        aria-live="polite"
      >
        {record.chat.map((m, i) => (
          <ChatBubble key={i} message={m} />
        ))}
        {aiTyping && <TypingBubble />}
        <div ref={bottomRef} />
      </main>

      <form
        className="space-y-2 border-t-2 border-leaf-100 bg-white px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        {/* One tap asks straight away. */}
        <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5">
          {quick.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              disabled={aiTyping}
              className="min-h-11 shrink-0 rounded-full border-2 border-leaf-300 bg-leaf-50 px-4 text-base font-bold text-leaf-800 active:bg-leaf-100 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              voice.listening
                ? t("voice.listening")
                : t("analysisChat.inputPlaceholder")
            }
            aria-label={t("analysisChat.inputLabel")}
            enterKeyHint="send"
            className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-leaf-500 px-4 text-lg outline-none focus:border-leaf-700"
          />
          {voice.supported && (
            <MicButton
              listening={voice.listening}
              onStart={voice.start}
              onStop={voice.stop}
              disabled={aiTyping}
            />
          )}
          <button
            type="submit"
            disabled={!input.trim() || aiTyping}
            aria-label={t("analysisChat.send")}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-600 text-white shadow-md active:bg-leaf-700 disabled:bg-leaf-200"
          >
            <Send size={24} />
          </button>
        </div>
      </form>
    </>
  );
}
