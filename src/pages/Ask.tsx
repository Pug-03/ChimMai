import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Coins,
  Gauge,
  HeartPulse,
  RotateCcw,
  Scissors,
  Send,
  Snowflake,
  Sparkles,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import MicButton from "../components/MicButton";
import { useSpeechInput } from "../hooks/useSpeechInput";
import { useToast } from "../context/ToastContext";
import BottomNav from "../components/BottomNav";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { ChatBubble, TypingBubble } from "../components/ChatBubbles";
import Mascot from "../components/Mascot";
import { PageHeader, PhoneShell } from "../components/ui";
import { useApp } from "../context/AppContext";
import { askDurianExpert } from "../lib/ai";
import { suggestedTopics, type KnowledgeTopic } from "../lib/knowledge";
import type { ChatMessage } from "../lib/types";

const CHAT_KEY = "duriansense.askChat";

const TOPIC_ICONS: Record<KnowledgeTopic["id"], LucideIcon> = {
  ripe: Gauge,
  varieties: BookOpen,
  storage: Snowflake,
  season: CalendarDays,
  health: HeartPulse,
  price: Coins,
  open: Scissors,
  menu: Utensils,
};

function loadChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

function saveChat(chat: ChatMessage[]) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(chat.slice(-60)));
  } catch {
    /* chat history is a convenience; ignore storage failures */
  }
}

/** "Ask AI" tab: a durian expert for general questions, with one-tap topics. */
export default function Ask() {
  const { t } = useTranslation();
  const { user } = useApp();
  const [chat, setChat] = useState<ChatMessage[]>(loadChat);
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
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const topics = suggestedTopics(user?.role);

  useEffect(() => saveChat(chat), [chat]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.length, typing]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || typing) return;
    setInput("");
    const prior = chat;
    setChat((c) => [...c, { from: "user", text: q, time: Date.now() }]);
    setTyping(true);
    const reply = await askDurianExpert(q, prior);
    setChat((c) => [...c, { from: "ai", text: reply, time: Date.now() }]);
    setTyping(false);
  }

  const topicButton = (id: KnowledgeTopic["id"], compact: boolean) => {
    const Icon = TOPIC_ICONS[id];
    const label = t(`ask.topics.${id}`);
    return (
      <button
        key={id}
        type="button"
        onClick={() => ask(label)}
        disabled={typing}
        className={
          compact
            ? "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-leaf-300 bg-white px-3 text-lg font-bold text-leaf-800 active:bg-leaf-50 disabled:opacity-50"
            : "flex min-h-[4.5rem] items-center gap-2.5 rounded-2xl bg-white p-3 text-left text-lg font-bold leading-snug shadow-sm ring-1 ring-leaf-200 active:bg-leaf-50 disabled:opacity-50 short:min-h-14 short:p-2"
        }
      >
        <span
          className={`flex shrink-0 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700 ${
            compact ? "h-7 w-7" : "h-10 w-10"
          }`}
        >
          <Icon size={compact ? 16 : 22} aria-hidden="true" />
        </span>
        {label}
      </button>
    );
  };

  return (
    <PhoneShell>
      <PageHeader
        title={t("ask.title")}
        icon={<Sparkles size={24} />}
        right={
          <span className="flex items-center gap-2">
            {chat.length > 0 && (
              <button
                type="button"
                onClick={() => setChat([])}
                aria-label={t("ask.clear")}
                title={t("ask.clear")}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 active:bg-white/35"
              >
                <RotateCcw size={22} />
              </button>
            )}
            <LanguageSwitcher tone="dark" />
          </span>
        }
      />

      <main
        className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3"
        aria-live="polite"
      >
        {chat.length === 0 ? (
          <>
            <div className="flex items-center gap-3">
              <Mascot size={72} className="shrink-0 short:hidden" />
              <div>
                <p className="text-xl font-extrabold leading-snug">
                  {t("ask.hello")}
                </p>
                <p className="text-base text-bark-500 short:hidden">
                  {t("ask.helloSub")}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {topics.map((id) => topicButton(id, false))}
            </div>
          </>
        ) : (
          chat.map((m, i) => <ChatBubble key={i} message={m} />)
        )}
        {typing && <TypingBubble />}
        <div ref={bottomRef} />
      </main>

      <form
        className="space-y-2 border-t-2 border-leaf-100 bg-white px-3 py-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        {chat.length > 0 && (
          <div
            className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5"
            aria-label={t("ask.moreTopics")}
          >
            {topics.map((id) => topicButton(id, true))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              voice.listening ? t("voice.listening") : t("ask.inputPlaceholder")
            }
            aria-label={t("ask.inputLabel")}
            enterKeyHint="send"
            className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-leaf-400 px-4 text-lg outline-none focus:border-leaf-600"
          />
          {voice.supported && (
            <MicButton
              listening={voice.listening}
              onStart={voice.start}
              onStop={voice.stop}
              disabled={typing}
            />
          )}
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label={t("ask.send")}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-600 text-white shadow-md active:bg-leaf-700 disabled:bg-leaf-200"
          >
            <Send size={24} />
          </button>
        </div>
      </form>

      <BottomNav />
    </PhoneShell>
  );
}
