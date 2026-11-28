import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CloudOff,
  CloudUpload,
  Headphones,
  Mic,
  ScanSearch,
  Sparkles,
  Square,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import BottomNav from "../components/BottomNav";
import CameraCapture from "../components/CameraCapture";
import DueReminders from "../components/DueReminders";
import DurianGuide from "../components/DurianGuide";
import LotBar from "../components/LotBar";
import VarietyPicker from "../components/VarietyPicker";
import Mascot from "../components/Mascot";
import { BigButton, Card, PhoneShell } from "../components/ui";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { analyzeDurian } from "../lib/ai";
import { extractKnockFeatures } from "../lib/audioFeatures";
import { formatAnalysisMessage } from "../lib/mockAi";
import { loadActiveLot, saveActiveLot } from "../lib/lots";
import { addPending, loadPending, removePending, type PendingAnalysis } from "../lib/pending";
import type { VarietyId } from "../lib/varieties";
import { checkPhoto, type PhotoIssue } from "../lib/photoQuality";
import { fileToThumbnail } from "../lib/storage";
import {
  FREE_WEEKLY_LIMIT,
  type AnalysisRecord,
  type AnalysisResult,
  type Plan,
} from "../lib/types";

type PhotoKey = "stem" | "body" | "bottom";

const PHOTO_STEPS: { key: PhotoKey; no: number; titleKey: string; hintKey: string }[] = [
  { key: "stem", no: 1, titleKey: "analyze.photoStem", hintKey: "analyze.photoStemHint" },
  { key: "body", no: 2, titleKey: "analyze.photoBody", hintKey: "analyze.photoBodyHint" },
  { key: "bottom", no: 3, titleKey: "analyze.photoBottom", hintKey: "analyze.photoBottomHint" },
];

/** Which home-screen layout to show while both are being compared:
 *  "steps" (one step per screen, the default) or "compact" (one screen).
 *  `?layout=compact` in the URL switches and is remembered on this device. */
type AnalyzeLayout = "steps" | "compact";
const LAYOUT_KEY = "duriansense.analyzeLayout";
function analyzeLayout(): AnalyzeLayout {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("layout");
    if (fromUrl === "steps" || fromUrl === "compact") localStorage.setItem(LAYOUT_KEY, fromUrl);
    return localStorage.getItem(LAYOUT_KEY) === "compact" ? "compact" : "steps";
  } catch {
    return "steps";
  }
}

/** i18n title key for a photo angle, if any. */
function photoTitleKey(key: PhotoKey): string | undefined {
  return PHOTO_STEPS.find((s) => s.key === key)?.titleKey;
}

/** Build a history record (with a fresh id) from a completed analysis. */
function buildAnalysisRecord(
  photos: Record<PhotoKey, string>,
  audio: string,
  result: AnalysisResult,
  lot: string | null,
  variety: VarietyId | null,
): AnalysisRecord {
  return {
    ...(lot ? { lot } : {}),
    ...(variety ? { variety } : {}),
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    photos,
    audio,
    result,
    chat: [{ from: "ai", text: formatAnalysisMessage(result), time: Date.now() }],
  };
}

/** Full-screen "AI is thinking" state shown while an analysis runs. */
function AnalyzingScreen() {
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

/** Sticky greeting header with the remaining-quota chip. */
function AnalyzeHeader({ name, remaining }: { name: string; remaining: number | null }) {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-leaf-600 px-4 py-3 text-white shadow-md">
      <Mascot size={44} />
      <div className="flex-1">
        <h1 className="text-xl font-extrabold leading-tight">
          {t("analyze.greeting", { name })}
        </h1>
        <p className="text-sm text-leaf-100">{t("analyze.subtitle")}</p>
      </div>
      {remaining !== null && (
        <span className="rounded-full bg-white/20 px-3 py-1.5 text-base font-bold">
          {t("analyze.remaining", { count: remaining })}
        </span>
      )}
    </header>
  );
}

/** Banner shown when the user's analysis quota is exhausted. */
function QuotaBlockedCard({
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
        {plan === "trial"
          ? t("analyze.quotaTrial")
          : t("analyze.quotaWeekly", { count: FREE_WEEKLY_LIMIT })}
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

export default function Analyze() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, addRecord, quota } = useApp();
  const toast = useToast();
  const [photos, setPhotos] = useState<Record<PhotoKey, string | null>>({
    stem: null,
    body: null,
    bottom: null,
  });
  // Quality warning per photo (dark / bright / blurry), null when it looks fine.
  const [issues, setIssues] = useState<Partial<Record<PhotoKey, PhotoIssue | null>>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [variety, setVariety] = useState<VarietyId | null>(null);
  // Merchant batch mode: analyses are filed under the active lot.
  const isMerchant = user?.role === "middleman";
  const [lot, setLot] = useState<string | null>(() => (isMerchant ? loadActiveLot() : null));
  function changeLot(next: string | null) {
    setLot(next);
    saveActiveLot(next);
  }
  const [cameraFor, setCameraFor] = useState<PhotoKey | null>(null);
  const [layout] = useState(analyzeLayout);
  // Steps layout: 0 variety, 1 photos, 2 knock, 3 review & send.
  const [step, setStep] = useState(0);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  // One hidden input per slot × source (camera / gallery)
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const recorder = useAudioRecorder({
    onRecorded: () => toast.show(t("analyze.recordedToast")),
    onUploaded: () => toast.show(t("analyze.uploadedToast")),
  });

  /** Store a photo for a slot, then check it and warn if it's too dark/blurry. */
  function setPhoto(key: PhotoKey, url: string) {
    setPhotos((p) => ({ ...p, [key]: url }));
    setIssues((i) => ({ ...i, [key]: null }));
    const titleKey = photoTitleKey(key);
    checkPhoto(url).then((issue) => {
      setIssues((i) => ({ ...i, [key]: issue }));
      toast.show(
        issue
          ? t(`photoQuality.${issue}`)
          : t("analyze.photoTakenToast", { title: titleKey ? t(titleKey) : "" }),
      );
    });
  }

  async function onPhotoPicked(key: PhotoKey, file: File | undefined) {
    if (!file) return;
    try {
      setPhoto(key, await fileToThumbnail(file));
    } catch {
      alert(t("analyze.readImgError"));
    }
  }

  // Prefer the in-app live camera (getUserMedia), but it only works in a secure
  // context (localhost / HTTPS). When the page is served over plain HTTP — e.g.
  // a dev server opened by its LAN IP on a phone — getUserMedia is blocked, so
  // fall back to the native camera input (`capture="environment"`), which opens
  // the device's rear camera directly instead of an upload prompt.
  function openCapture(key: PhotoKey) {
    const canUseInAppCamera =
      window.isSecureContext && !!navigator.mediaDevices?.getUserMedia;
    if (canUseInAppCamera) {
      setCameraFor(key);
    } else {
      inputRefs.current[`${key}-cam`]?.click();
    }
  }

  // Offline queue: analyses captured without a connection wait here and are
  // sent automatically when the browser comes back online.
  const [online, setOnline] = useState(() => navigator.onLine);
  const [pending, setPending] = useState<PendingAnalysis[]>(() => loadPending());
  const [flushing, setFlushing] = useState(false);
  const flushingRef = useRef(false);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  useEffect(() => {
    if (online && pending.length > 0) flushPending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  /** Analyse one capture; null when the AI says it isn't a real durian. */
  async function analyzeToRecord(p: Omit<PendingAnalysis, "id" | "createdAt">) {
    // Feature 2: summarize the knock sound for the model (it can't hear audio).
    const knock = p.audio ? await extractKnockFeatures(p.audio) : null;
    const result = await analyzeDurian(p.photos, knock, p.variety);
    // Feature 1: if it isn't a real durian, don't record it.
    if (!result.isRealDurian) return null;
    return buildAnalysisRecord(p.photos, p.audio, result, p.lot, p.variety as VarietyId | null);
  }

  async function flushPending() {
    if (flushingRef.current || quota.blocked) return;
    flushingRef.current = true;
    setFlushing(true);
    let sent = 0;
    for (const p of loadPending()) {
      if (!navigator.onLine) break;
      try {
        const record = await analyzeToRecord(p);
        if (record) {
          addRecord(record);
          sent++;
        }
        removePending(p.id);
      } catch {
        break; // keep it queued and try again next time
      }
    }
    setPending(loadPending());
    flushingRef.current = false;
    setFlushing(false);
    if (sent > 0) toast.show(t("offline.sentToast", { count: sent }));
  }

  const photosDone = PHOTO_STEPS.filter((s) => photos[s.key]).length;
  const ready = photosDone === 3 && !!recorder.audio;

  async function submit() {
    if (!ready || quota.blocked || analyzing) return;
    const capture = {
      photos: { stem: photos.stem!, body: photos.body!, bottom: photos.bottom! },
      audio: recorder.audio!,
      variety,
      lot,
    };
    if (!navigator.onLine) {
      const item = {
        ...capture,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
      };
      if (!addPending(item)) {
        toast.show(t("offline.fullToast"));
        return;
      }
      setPending(loadPending());
      setPhotos({ stem: null, body: null, bottom: null });
      setIssues({});
      recorder.clear();
      setStep(1);
      toast.show(t("offline.queuedToast"));
      return;
    }
    setAnalyzing(true);
    try {
      const record = await analyzeToRecord(capture);
      if (!record) {
        toast.show(t("analyze.notDurianToast"));
        setAnalyzing(false);
        return;
      }
      addRecord(record);
      navigate(`/app/analysis/${record.id}`);
    } catch {
      toast.show(t("analyze.aiError"));
      setAnalyzing(false);
    }
  }

  if (analyzing) return <AnalyzingScreen />;

  // --- Shared pieces used by both layouts ----------------------------------

  const statusBlock = (
    <>
      {!online && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-2xl bg-bark-800 px-4 py-3 text-base font-bold text-white"
        >
          <CloudOff size={22} className="mt-0.5 shrink-0" /> {t("offline.banner")}
        </p>
      )}

      {pending.length > 0 && (
        <Card className="flex items-center gap-3 border-2 border-husk-300 p-3">
          <CloudUpload size={26} className="shrink-0 text-husk-600" />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-extrabold leading-snug">
              {t("offline.pending", { count: pending.length })}
            </div>
            <div className="text-sm text-bark-500">{t("offline.pendingHint")}</div>
          </div>
          {online && (
            <button
              type="button"
              onClick={flushPending}
              disabled={flushing}
              className="min-h-11 shrink-0 rounded-xl bg-leaf-600 px-3 text-base font-bold text-white disabled:bg-leaf-200"
            >
              {flushing ? t("offline.sending") : t("offline.sendNow")}
            </button>
          )}
        </Card>
      )}

      <DueReminders />

      {isMerchant && <LotBar lot={lot} onChange={changeLot} />}

      {quota.blocked && (
        <QuotaBlockedCard
          plan={user?.plan}
          onTopUp={() => navigate("/app/topup")}
          onSeeDetails={() => navigate("/app/profile")}
        />
      )}
    </>
  );

  // Hidden inputs stay mounted whatever is on screen: `-cam` opens the native
  // camera (used when the in-app camera can't run), `-gal` lets the in-app
  // camera's "pick from device" fallback choose a file, and the audio input
  // backs every "upload a sound file" button.
  const hiddenInputs = (
    <>
      {PHOTO_STEPS.map((s) => (
        <span key={`${s.key}-in`}>
          <input
            ref={(el) => {
              inputRefs.current[`${s.key}-cam`] = el;
            }}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onPhotoPicked(s.key, e.target.files?.[0])}
          />
          <input
            ref={(el) => {
              inputRefs.current[`${s.key}-gal`] = el;
            }}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onPhotoPicked(s.key, e.target.files?.[0])}
          />
        </span>
      ))}
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => recorder.loadFile(e.target.files?.[0])}
      />
    </>
  );

  const stepBadge = (n: number) => (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-base text-white">
      {n}
    </span>
  );

  const photoIssueLines = PHOTO_STEPS.filter((s) => photos[s.key] && issues[s.key]).map((s) => (
    <p key={s.key} className="flex items-center gap-1 text-sm font-bold text-red-600">
      <AlertTriangle size={14} className="shrink-0" />
      {t(s.titleKey)}: {t(`photoQuality.${issues[s.key]}`)}
    </p>
  ));

  /** One row per angle (stem / body / bottom); each opens the camera. */
  const photoRows = (
    <div className="space-y-2">
      {PHOTO_STEPS.map((s) => {
        const done = !!photos[s.key];
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => openCapture(s.key)}
            className={`flex w-full items-center gap-3 rounded-2xl border-2 p-2 text-left active:scale-[0.99] ${
              done ? "border-leaf-400 bg-leaf-50" : "border-dashed border-bark-300/50 bg-husk-50"
            }`}
          >
            <span className="relative shrink-0">
              {done ? (
                <img
                  src={photos[s.key]!}
                  alt={t("analyze.photoAlt", { title: t(s.titleKey) })}
                  className="h-12 w-12 rounded-xl border-2 border-leaf-400 object-cover"
                />
              ) : (
                <DurianGuide part={s.key} size={46} />
              )}
              {done && (
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-leaf-600 text-white ring-2 ring-white">
                  <Check size={15} strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">
                {s.no}. {t(s.titleKey)}
              </span>
              <span className="block text-sm text-bark-500">{t(s.hintKey)}</span>
              {done && issues[s.key] && (
                <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-red-600">
                  <AlertTriangle size={14} className="shrink-0" />
                  {t(`photoQuality.${issues[s.key]}`)}
                </span>
              )}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-sm font-bold ${
                done ? "bg-leaf-100 text-leaf-700" : "bg-leaf-600 text-white"
              }`}
            >
              <Camera size={16} /> {done ? t("analyze.retake") : t("analyze.takePhoto")}
            </span>
          </button>
        );
      })}
    </div>
  );

  /** Three tiles side by side — the compact layout's photo picker. */
  const photoGrid = (
    <div className="grid grid-cols-3 gap-2">
      {PHOTO_STEPS.map((s) => {
        const done = !!photos[s.key];
        const bad = done && !!issues[s.key];
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => openCapture(s.key)}
            aria-label={`${s.no}. ${t(s.titleKey)} — ${done ? t("analyze.retake") : t("analyze.takePhoto")}`}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl border-2 p-2 active:scale-[0.98] ${
              bad
                ? "border-red-400 bg-red-50"
                : done
                  ? "border-leaf-400 bg-leaf-50"
                  : "border-dashed border-bark-300/50 bg-husk-50"
            }`}
          >
            <span className="relative">
              {done ? (
                <img
                  src={photos[s.key]!}
                  alt=""
                  className="h-14 w-14 rounded-xl border-2 border-leaf-400 object-cover"
                />
              ) : (
                <DurianGuide part={s.key} size={52} />
              )}
              {done && (
                <span
                  className={`absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full text-white ring-2 ring-white ${
                    bad ? "bg-red-500" : "bg-leaf-600"
                  }`}
                >
                  {bad ? <AlertTriangle size={14} strokeWidth={3} /> : <Check size={15} strokeWidth={3} />}
                </span>
              )}
              {!done && (
                <span className="absolute -bottom-1 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-leaf-600 text-white ring-2 ring-white">
                  <Camera size={15} />
                </span>
              )}
            </span>
            <span className="text-center text-base font-extrabold leading-tight">
              {t(s.titleKey)}
            </span>
          </button>
        );
      })}
    </div>
  );

  const recordingView = (
    <div className="space-y-3 text-center">
      <div className="flex items-center justify-center gap-2 text-2xl font-extrabold text-red-600">
        <span className="h-4 w-4 animate-pulse rounded-full bg-red-600" />
        {t("analyze.recording", { sec: recorder.seconds })}
      </div>
      <button
        type="button"
        onClick={recorder.stop}
        className="animate-rec mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500 text-white shadow-lg active:bg-red-600"
        aria-label={t("analyze.stopRec")}
      >
        <Square size={40} fill="currentColor" />
      </button>
      <p className="text-lg font-bold text-bark-500">{t("analyze.tapToStop")}</p>
    </div>
  );

  const audioPreview = recorder.audio && (
    <div className="space-y-1 rounded-2xl bg-leaf-50 p-2">
      <p className="flex items-center gap-2 text-base font-bold text-leaf-800">
        <Headphones size={18} /> {t("analyze.listen")}
      </p>
      <audio src={recorder.audio} controls className="w-full" />
    </div>
  );

  const micError = recorder.error && (
    <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
      <AlertTriangle size={20} className="shrink-0" /> {t("analyze.micError")}
    </p>
  );

  const submitLabel =
    ready && !online ? (
      <span className="inline-flex items-center justify-center gap-2">
        <CloudOff size={26} /> {t("offline.submit")}
      </span>
    ) : ready ? (
      <span className="inline-flex items-center justify-center gap-2">
        <ScanSearch size={28} /> {t("analyze.submitReady")}
      </span>
    ) : (
      t("analyze.submitNotReady")
    );

  const cameraOverlay = cameraFor && (
    <CameraCapture
      title={photoTitleKey(cameraFor) ? t(photoTitleKey(cameraFor)!) : ""}
      onCapture={(url) => {
        setPhoto(cameraFor, url);
        setCameraFor(null);
      }}
      onPickFromDevice={() => {
        const key = cameraFor;
        setCameraFor(null);
        setTimeout(() => inputRefs.current[`${key}-gal`]?.click(), 0);
      }}
      onClose={() => setCameraFor(null)}
    />
  );

  // --- Layout 1: everything on one compact screen ---------------------------

  if (layout === "compact") {
    return (
      <PhoneShell>
        <AnalyzeHeader name={user?.firstName ?? ""} remaining={quota.remaining} />

        <main className="flex-1 min-h-0 space-y-2.5 overflow-y-auto px-4 pb-3 pt-2.5">
          {statusBlock}

          <VarietyPicker value={variety} onChange={setVariety} compact />

          <Card className="space-y-2 p-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              {stepBadge(1)}
              {t("analyze.step1Title", { done: photosDone })}
            </h2>
            {photoGrid}
            {photoIssueLines}
          </Card>

          <Card className="space-y-2 p-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              {stepBadge(2)}
              {t("analyze.step2Title")}
              {recorder.audio && <Check size={22} className="text-leaf-600" strokeWidth={3} />}
            </h2>
            {recorder.recording ? (
              recordingView
            ) : (
              <>
                {recorder.audio ? audioPreview : (
                  <p className="text-base leading-snug text-bark-500">{t("analyze.step2Desc")}</p>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={recorder.start}
                    className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-lg font-bold shadow-md ${
                      recorder.audio
                        ? "border-3 border-leaf-500 bg-white text-leaf-700 active:bg-leaf-50"
                        : "bg-leaf-600 text-white active:bg-leaf-700"
                    }`}
                  >
                    <Mic size={22} />
                    {recorder.audio ? t("analyze.recordAgain") : t("analyze.startRec")}
                  </button>
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="min-h-14 shrink-0 rounded-2xl bg-husk-100 px-3 text-base font-bold text-bark-800 active:bg-husk-200"
                  >
                    {t("analyze.uploadAudioShort")}
                  </button>
                </div>
                {micError}
              </>
            )}
          </Card>

          <BigButton onClick={submit} disabled={!ready || quota.blocked}>
            {submitLabel}
          </BigButton>
          {hiddenInputs}
        </main>

        {cameraOverlay}
        <BottomNav />
      </PhoneShell>
    );
  }

  // --- Layout 2: one step per screen -----------------------------------------

  const STEP_NAMES = [
    t("analyze.stepVariety"),
    t("analyze.stepPhotos"),
    t("analyze.stepKnock"),
    t("analyze.stepReview"),
  ];
  const lastStep = STEP_NAMES.length - 1;
  const canNext =
    step === 0 ? true : step === 1 ? photosDone === 3 : step === 2 ? !!recorder.audio && !recorder.recording : false;
  const blockedHint =
    step === 1 && photosDone < 3
      ? t("analyze.needPhotos")
      : step === 2 && !recorder.audio
        ? t("analyze.needKnock")
        : null;

  return (
    <PhoneShell>
      <AnalyzeHeader name={user?.firstName ?? ""} remaining={quota.remaining} />

      {/* Where am I: "Step 2 of 4 · Take 3 photos" + four segments. */}
      <div className="space-y-1.5 bg-cream px-4 pb-1 pt-2.5">
        <p className="flex items-baseline gap-2 text-base font-extrabold">
          <span className="text-leaf-700">
            {t("analyze.stepOf", { n: step + 1, total: STEP_NAMES.length })}
          </span>
          <span className="truncate">· {STEP_NAMES[step]}</span>
        </p>
        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {STEP_NAMES.map((name, i) => (
            <span
              key={name}
              className={`h-2 rounded-full ${i <= step ? "bg-leaf-600" : "bg-leaf-100"}`}
            />
          ))}
        </div>
      </div>

      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-3 pt-2">
        {step === 0 && (
          <>
            {statusBlock}
            <VarietyPicker value={variety} onChange={setVariety} />
          </>
        )}

        {step === 1 && (
          <Card className="space-y-2">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              {stepBadge(2)}
              {t("analyze.step1Title", { done: photosDone })}
            </h2>
            <p className="flex items-center gap-1.5 rounded-xl bg-leaf-50 px-3 py-1.5 text-base font-bold leading-snug text-leaf-700">
              <Camera size={18} className="shrink-0" />
              {t("analyze.step1Note")}
            </p>
            {photoRows}
          </Card>
        )}

        {step === 2 && (
          <Card className="space-y-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              {stepBadge(3)}
              {t("analyze.step2Title")}
              {recorder.audio && <Check size={22} className="text-leaf-600" strokeWidth={3} />}
            </h2>
            <p className="text-base text-bark-500">{t("analyze.step2Desc")}</p>
            {recorder.recording ? (
              recordingView
            ) : (
              <>
                {audioPreview}
                <BigButton variant={recorder.audio ? "outline" : "primary"} onClick={recorder.start}>
                  <span className="inline-flex items-center justify-center gap-2">
                    <Mic size={22} />
                    {recorder.audio ? t("analyze.recordAgain") : t("analyze.startRec")}
                  </span>
                </BigButton>
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="block min-h-12 w-full text-center text-lg font-bold text-leaf-700 underline"
                >
                  {t("analyze.uploadAudio")}
                </button>
                {micError}
              </>
            )}
          </Card>
        )}

        {step === 3 && (
          <>
            {quota.blocked && (
              <QuotaBlockedCard
                plan={user?.plan}
                onTopUp={() => navigate("/app/topup")}
                onSeeDetails={() => navigate("/app/profile")}
              />
            )}
            <Card className="space-y-3">
              <h2 className="flex items-center gap-2 text-xl font-extrabold">
                {stepBadge(4)}
                {t("analyze.stepReview")}
              </h2>
              <button
                type="button"
                onClick={() => setStep(0)}
                className="flex w-full items-center justify-between rounded-2xl bg-leaf-50 px-3 py-2 text-left text-lg"
              >
                <span className="font-bold text-bark-500">{t("variety.title")}</span>
                <span className="font-extrabold">
                  {variety ? t(`variety.${variety}.name`) : t("variety.unknown")}
                </span>
              </button>
              <div className="grid grid-cols-3 gap-2">
                {PHOTO_STEPS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex flex-col items-center gap-1"
                  >
                    <img
                      src={photos[s.key] ?? ""}
                      alt={t("analyze.photoAlt", { title: t(s.titleKey) })}
                      className={`aspect-square w-full max-w-28 rounded-2xl border-2 object-cover ${
                        issues[s.key] ? "border-red-400" : "border-leaf-400"
                      }`}
                    />
                    <span className="text-center text-sm font-bold leading-tight">{t(s.titleKey)}</span>
                  </button>
                ))}
              </div>
              {photoIssueLines}
              {recorder.audio && <audio src={recorder.audio} controls className="w-full" />}
              <p className="text-center text-sm text-bark-500">{t("analyze.reviewHint")}</p>
            </Card>
          </>
        )}
        {hiddenInputs}
      </main>

      {/* Back / Next — always in the same spot above the tab bar. */}
      <div className="space-y-1.5 border-t-2 border-leaf-100 bg-cream px-4 py-2.5">
        {blockedHint && (
          <p className="text-center text-base font-bold text-bark-500">{blockedHint}</p>
        )}
        <div className="flex gap-2">
          {step > 0 && (
            <BigButton
              variant="outline"
              onClick={() => setStep(step - 1)}
              aria-label={t("analyze.back")}
              className="w-auto! shrink-0 px-4"
            >
              <span className="inline-flex items-center gap-1">
                <ArrowLeft size={22} />
                {/* On the last step the send button needs the room. */}
                {step < lastStep && t("analyze.back")}
              </span>
            </BigButton>
          )}
          {step < lastStep ? (
            <BigButton onClick={() => setStep(step + 1)} disabled={!canNext}>
              <span className="inline-flex items-center justify-center gap-1">
                {t("analyze.next")} <ArrowRight size={22} />
              </span>
            </BigButton>
          ) : (
            <BigButton onClick={submit} disabled={!ready || quota.blocked}>
              {submitLabel}
            </BigButton>
          )}
        </div>
      </div>

      {cameraOverlay}
      <BottomNav />
    </PhoneShell>
  );
}
