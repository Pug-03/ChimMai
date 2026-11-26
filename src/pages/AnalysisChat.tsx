import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Clock,
  Gauge,
  Lightbulb,
  ScanSearch,
  Send,
  ShieldCheck,
  Sprout,
  Volume2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PageHeader, PhoneShell } from "../components/ui";
import CertificateButton from "../components/CertificateButton";
import Mascot from "../components/Mascot";
import OutcomeCard from "../components/OutcomeCard";
import ReminderCard from "../components/ReminderCard";
import { useApp } from "../context/AppContext";
import { ripenessDotClass } from "../lib/mockAi";
import { durianChat } from "../lib/ai";
import { loadActiveLot } from "../lib/lots";
import { dateLocale } from "../i18n";

export default function AnalysisChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { history, updateRecord } = useApp();
  const record = history.find((r) => r.id === id);
  const [input, setInput] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [record?.chat.length, aiTyping]);

  if (!record) {
    return (
      <PhoneShell>
        <PageHeader title={t("analysisChat.notFoundTitle")} backTo="/app/history" />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <Mascot size={120} mood="thinking" />
          <p className="text-xl text-bark-500">{t("analysisChat.notFound")}</p>
          <BigButton onClick={() => navigate("/app")}>{t("analysisChat.backHome")}</BigButton>
        </main>
      </PhoneShell>
    );
  }

  async function send() {
    const q = input.trim();
    if (!q || aiTyping || !record) return;
    setInput("");
    const history = [...record.chat];
    updateRecord(record.id, (r) => ({
      ...r,
      chat: [...r.chat, { from: "user" as const, text: q, time: Date.now() }],
    }));
    setAiTyping(true);
    // Feature 3: real AI reply (falls back to the local mock when offline).
    const reply = await durianChat(q, record.result, history);
    updateRecord(record.id, (r) => ({
      ...r,
      chat: [...r.chat, { from: "ai" as const, text: reply, time: Date.now() }],
    }));
    setAiTyping(false);
  }

  const QUICK_QUESTIONS = [
    t("analysisChat.quick1"),
    t("analysisChat.quick2"),
    t("analysisChat.quick3"),
  ];
  const { result } = record;

  const facts: { Icon: typeof Gauge; label: string; value: string }[] = [
    {
      Icon: ShieldCheck,
      label: t("analysisChat.factAuthenticity"),
      value: result.isRealDurian
        ? t("analysisChat.authentic", { pct: result.realConfidence })
        : t("analysisChat.notAuthentic", { pct: result.realConfidence }),
    },
    ...(record.variety
      ? [{ Icon: Sprout, label: t("variety.fact"), value: t(`variety.${record.variety}.name`) }]
      : []),
    { Icon: Gauge, label: t("analysisChat.factRipeness"), value: `${result.ripenessLabel} (${result.ripenessPercent}%)` },
    { Icon: Volume2, label: t("analysisChat.factKnock"), value: result.knockNote },
    { Icon: Clock, label: t("analysisChat.factTiming"), value: result.daysToEat },
    { Icon: Lightbulb, label: t("analysisChat.factAdvice"), value: result.suggestion },
  ];

  return (
    <PhoneShell>
      <PageHeader
        title={t("analysisChat.title")}
        icon={<ScanSearch size={24} />}
        backTo={-1}
      />

      {/* Result summary strip */}
      <div className="flex items-center gap-3 bg-husk-100 px-4 py-3">
        <div className="flex gap-1.5">
          {[record.photos.stem, record.photos.body, record.photos.bottom]
            .filter(Boolean)
            .map((src, i) => (
              <img
                key={i}
                src={src}
                alt={[t("analysisChat.altStem"), t("analysisChat.altBody"), t("analysisChat.altBottom")][i]}
                className="h-14 w-14 rounded-xl border-2 border-white object-cover shadow"
              />
            ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-lg font-extrabold">
            <span
              className={`h-3.5 w-3.5 shrink-0 rounded-full ${ripenessDotClass(
                result.ripenessPercent
              )}`}
            />
            <span className="truncate">
              {result.ripenessLabel} • {result.ripenessPercent}%
            </span>
          </div>
          <div className="truncate text-base text-bark-500">
            {new Date(record.createdAt).toLocaleString(dateLocale(i18n.language), {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </div>
        </div>
      </div>
      {record.audio && (
        <div className="bg-husk-50 px-4 py-2">
          <audio src={record.audio} controls className="h-10 w-full" />
        </div>
      )}

      {/* Chat area */}
      <main className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {/* Structured result card */}
        <Card className="space-y-3 p-4">
          <h2 className="text-lg font-extrabold text-leaf-800">{t("analysisChat.resultTitle")}</h2>
          {facts.map(({ Icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
                <Icon size={20} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-bark-500">{label}</div>
                <div className="text-base leading-snug text-bark-800">{value}</div>
              </div>
            </div>
          ))}
        </Card>

        {!record.outcome && <ReminderCard record={record} />}
        <OutcomeCard record={record} />

        <CertificateButton record={record} />

        {record.lot && record.lot === loadActiveLot() && (
          <BigButton variant="secondary" onClick={() => navigate("/app")}>
            <span className="inline-flex items-center justify-center gap-2">
              <ScanSearch size={22} /> {t("lot.next")}
            </span>
          </BigButton>
        )}

        {record.chat.map((m, i) =>
          m.from === "ai" ? (
            <div key={i} className="flex items-end gap-2">
              <Mascot size={40} className="shrink-0" />
              <div className="max-w-[80%] whitespace-pre-line rounded-3xl rounded-bl-md bg-white px-4 py-3 text-lg leading-relaxed shadow-md">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={i} className="flex justify-end">
              <div className="max-w-[80%] whitespace-pre-line rounded-3xl rounded-br-md bg-leaf-600 px-4 py-3 text-lg leading-relaxed text-white shadow-md">
                {m.text}
              </div>
            </div>
          )
        )}
        {aiTyping && (
          <div className="flex items-end gap-2">
            <Mascot size={40} mood="thinking" className="shrink-0" />
            <div className="flex gap-1.5 rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-md">
              <span className="typing-dot h-3 w-3 rounded-full bg-bark-300" />
              <span className="typing-dot h-3 w-3 rounded-full bg-bark-300" />
              <span className="typing-dot h-3 w-3 rounded-full bg-bark-300" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      {/* Quick questions + input */}
      <div className="border-t-2 border-leaf-100 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setInput(q)}
              className="min-h-11 shrink-0 rounded-full border-2 border-leaf-300 bg-leaf-50 px-4 text-base font-bold text-leaf-800 active:bg-leaf-100"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={t("analysisChat.inputPlaceholder")}
            aria-label={t("analysisChat.inputLabel")}
            className="min-h-14 flex-1 rounded-2xl border-2 border-leaf-200 px-4 text-lg outline-none focus:border-leaf-500"
          />
          <button
            type="button"
            onClick={send}
            disabled={!input.trim() || aiTyping}
            aria-label={t("analysisChat.send")}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-600 text-white shadow-md active:bg-leaf-700 disabled:bg-leaf-200"
          >
            <Send size={24} />
          </button>
        </div>
      </div>
    </PhoneShell>
  );
}
