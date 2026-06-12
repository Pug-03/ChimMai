import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Camera,
  Check,
  Headphones,
  ImagePlus,
  Mic,
  ScanSearch,
  Square,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { BigButton, Card, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import Mascot from "../components/Mascot";
import DurianGuide from "../components/DurianGuide";
import CameraCapture from "../components/CameraCapture";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { blobToDataUrl, fileToThumbnail } from "../lib/storage";
import { analyzeDurian, formatAnalysisMessage } from "../lib/mockAi";
import { FREE_WEEKLY_LIMIT } from "../lib/types";

type PhotoKey = "stem" | "body" | "bottom";

const PHOTO_STEPS: { key: PhotoKey; no: number; titleKey: string; hintKey: string }[] = [
  { key: "stem", no: 1, titleKey: "analyze.photoStem", hintKey: "analyze.photoStemHint" },
  { key: "body", no: 2, titleKey: "analyze.photoBody", hintKey: "analyze.photoBodyHint" },
  { key: "bottom", no: 3, titleKey: "analyze.photoBottom", hintKey: "analyze.photoBottomHint" },
];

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
  const [audio, setAudio] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [micError, setMicError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [cameraFor, setCameraFor] = useState<PhotoKey | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | undefined>(undefined);
  // One hidden input per slot × source (camera / gallery)
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    return () => {
      window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function onPhotoPicked(key: PhotoKey, file: File | undefined) {
    if (!file) return;
    try {
      const thumb = await fileToThumbnail(file);
      setPhotos((p) => ({ ...p, [key]: thumb }));
      const stepKey = PHOTO_STEPS.find((s) => s.key === key)?.titleKey;
      toast.show(t("analyze.photoTakenToast", { title: stepKey ? t(stepKey) : "" }));
    } catch {
      alert(t("analyze.readImgError"));
    }
  }

  async function startRecording() {
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setAudio(await blobToDataUrl(blob));
        toast.show(t("analyze.recordedToast"));
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setRecSeconds(0);
      timerRef.current = window.setInterval(
        () => setRecSeconds((s) => s + 1),
        1000
      );
    } catch {
      setMicError(t("analyze.micError"));
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
    window.clearInterval(timerRef.current);
  }

  async function onAudioFile(file: File | undefined) {
    if (!file) return;
    setAudio(await blobToDataUrl(file));
    toast.show(t("analyze.uploadedToast"));
  }

  const photosDone = PHOTO_STEPS.filter((s) => photos[s.key]).length;
  const ready = photosDone === 3 && !!audio;
  const readyCount = photosDone + (audio ? 1 : 0);

  function submit() {
    if (!ready || quota.blocked) return;
    setAnalyzing(true);
    // Simulate AI processing time
    setTimeout(() => {
      const result = analyzeDurian();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      addRecord({
        id,
        createdAt: Date.now(),
        photos: {
          stem: photos.stem!,
          body: photos.body!,
          bottom: photos.bottom!,
        },
        audio: audio!,
        result,
        chat: [
          { from: "ai", text: formatAnalysisMessage(result), time: Date.now() },
        ],
      });
      navigate(`/app/analysis/${id}`);
    }, 2200);
  }

  if (analyzing) {
    return (
      <PhoneShell>
        <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
          <Mascot size={150} mood="thinking" className="animate-bob" />
          <h2 className="text-3xl font-extrabold text-leaf-800">
            {t("analyze.analyzingTitle")}
          </h2>
          <p className="text-xl text-bark-500">
            {t("analyze.analyzingSub")}
          </p>
          <div className="flex gap-3">
            <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
            <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
            <span className="typing-dot h-4 w-4 rounded-full bg-leaf-500" />
          </div>
        </main>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell>
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-leaf-600 px-4 py-3 text-white shadow-md">
        <Mascot size={44} />
        <div className="flex-1">
          <h1 className="text-xl font-extrabold leading-tight">
            {t("analyze.greeting", { name: user?.firstName ?? "" })}
          </h1>
          <p className="text-sm text-leaf-100">{t("analyze.subtitle")}</p>
        </div>
        {quota.remaining !== null && (
          <span className="rounded-full bg-white/20 px-3 py-1.5 text-base font-bold">
            {t("analyze.remaining", { count: quota.remaining })}
          </span>
        )}
        <LanguageSwitcher tone="dark" />
      </header>

      <main className="flex-1 space-y-4 px-4 pb-28 pt-4">
        {!quota.blocked && (
          <Card className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold">{t("analyze.readiness")}</span>
              <span
                className={`text-lg font-extrabold ${
                  ready ? "text-leaf-700" : "text-bark-500"
                }`}
              >
                {ready ? t("analyze.ready") : t("analyze.readyCount", { count: readyCount })}
              </span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-leaf-100">
              <div
                className="h-full rounded-full bg-leaf-600 transition-all"
                style={{ width: `${(readyCount / 4) * 100}%` }}
              />
            </div>
            <p className="text-base text-bark-500">
              {ready ? t("analyze.readyHint") : t("analyze.notReadyHint")}
            </p>
          </Card>
        )}

        {quota.blocked && (
          <Card className="space-y-3 border-2 border-red-200 bg-red-50 text-center">
            <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-red-600">
              <AlertTriangle size={24} /> {t("analyze.quotaTitle")}
            </p>
            <p className="text-lg text-bark-700">
              {user?.plan === "trial"
                ? t("analyze.quotaTrial")
                : t("analyze.quotaWeekly", { count: FREE_WEEKLY_LIMIT })}
            </p>
            <BigButton variant="secondary" onClick={() => navigate("/app/profile")}>
              {t("analyze.quotaCta")}
            </BigButton>
          </Card>
        )}

        {/* Step 1: photos */}
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-leaf-600 text-lg text-white">
              1
            </span>
            {t("analyze.step1Title", { done: photosDone })}
          </h2>
          <p className="text-lg text-bark-500">
            {t("analyze.step1Desc")}
          </p>
          <p className="flex items-center gap-1.5 rounded-xl bg-leaf-50 px-3 py-2 text-base font-bold text-leaf-700">
            <Camera size={18} className="shrink-0" />
            {t("analyze.step1Note")}
          </p>
          {PHOTO_STEPS.map((s) => (
            <div
              key={s.key}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${
                photos[s.key]
                  ? "border-leaf-400 bg-leaf-50"
                  : "border-dashed border-bark-300/50 bg-husk-50"
              }`}
            >
              <DurianGuide part={s.key} size={64} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-lg font-extrabold">
                  {s.no}. {t(s.titleKey)}
                  {photos[s.key] && (
                    <Check size={20} className="text-leaf-600" strokeWidth={3} />
                  )}
                </div>
                <div className="text-base text-bark-500">{t(s.hintKey)}</div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCameraFor(s.key)}
                    className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-leaf-600 px-2 text-base font-bold text-white active:bg-leaf-700"
                  >
                    <Camera size={20} /> {t("analyze.takePhoto")}
                  </button>
                  <button
                    type="button"
                    onClick={() => inputRefs.current[`${s.key}-gal`]?.click()}
                    className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-husk-300 px-2 text-base font-bold text-bark-800 active:bg-husk-400"
                  >
                    <ImagePlus size={20} /> {t("analyze.fromDevice")}
                  </button>
                </div>
              </div>
              {photos[s.key] && (
                <img
                  src={photos[s.key]!}
                  alt={t("analyze.photoAlt", { title: t(s.titleKey) })}
                  className="h-20 w-20 shrink-0 rounded-xl border-2 border-leaf-400 object-cover"
                />
              )}
              <input
                ref={(el) => {
                  inputRefs.current[`${s.key}-gal`] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPhotoPicked(s.key, e.target.files?.[0])}
              />
            </div>
          ))}
        </Card>

        {/* Step 2: knock sound */}
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-leaf-600 text-lg text-white">
              2
            </span>
            {t("analyze.step2Title")}
            {audio && <Check size={22} className="text-leaf-600" strokeWidth={3} />}
          </h2>
          <p className="text-lg text-bark-500">
            {t("analyze.step2Desc")}
          </p>

          {recording ? (
            <div className="space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-extrabold text-red-600">
                <span className="h-4 w-4 animate-pulse rounded-full bg-red-600" />
                {t("analyze.recording", { sec: recSeconds })}
              </div>
              <button
                type="button"
                onClick={stopRecording}
                className="animate-rec mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500 text-white shadow-lg active:bg-red-600"
                aria-label={t("analyze.stopRec")}
              >
                <Square size={40} fill="currentColor" />
              </button>
              <p className="text-lg font-bold text-bark-500">{t("analyze.tapToStop")}</p>
            </div>
          ) : (
            <>
              {audio && (
                <div className="space-y-2 rounded-2xl bg-leaf-50 p-3">
                  <p className="flex items-center gap-2 text-lg font-bold text-leaf-800">
                    <Headphones size={20} /> {t("analyze.listen")}
                  </p>
                  <audio src={audio} controls className="w-full" />
                </div>
              )}
              <BigButton
                variant={audio ? "outline" : "primary"}
                onClick={startRecording}
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <Mic size={22} />
                  {audio ? t("analyze.recordAgain") : t("analyze.startRec")}
                </span>
              </BigButton>
              <label className="block min-h-12 w-full cursor-pointer text-center text-lg font-bold text-leaf-700 underline">
                {t("analyze.uploadAudio")}
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => onAudioFile(e.target.files?.[0])}
                />
              </label>
              {micError && (
                <p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-600">
                  <AlertTriangle size={20} className="shrink-0" /> {micError}
                </p>
              )}
            </>
          )}
        </Card>

        {/* Step 3: submit */}
        <BigButton
          onClick={submit}
          disabled={!ready || quota.blocked}
          className="min-h-20 text-2xl"
        >
          {ready ? (
            <span className="inline-flex items-center justify-center gap-2">
              <ScanSearch size={28} /> {t("analyze.submitReady")}
            </span>
          ) : (
            t("analyze.submitNotReady")
          )}
        </BigButton>
      </main>

      {cameraFor && (
        <CameraCapture
          title={(() => {
            const k = PHOTO_STEPS.find((s) => s.key === cameraFor)?.titleKey;
            return k ? t(k) : "";
          })()}
          onCapture={(url) => {
            const k = PHOTO_STEPS.find((s) => s.key === cameraFor)?.titleKey;
            setPhotos((p) => ({ ...p, [cameraFor]: url }));
            toast.show(t("analyze.photoTakenToast", { title: k ? t(k) : "" }));
            setCameraFor(null);
          }}
          onPickFromDevice={() => {
            const key = cameraFor;
            setCameraFor(null);
            setTimeout(() => inputRefs.current[`${key}-gal`]?.click(), 0);
          }}
          onClose={() => setCameraFor(null)}
        />
      )}

      <BottomNav />
    </PhoneShell>
  );
}
