import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CloudOff, ScanSearch } from "lucide-react";
import { useTranslation } from "react-i18next";

import BottomNav from "../components/BottomNav";
import CameraCapture from "../components/CameraCapture";
import DueReminders from "../components/DueReminders";
import LotBar from "../components/LotBar";
import VarietyPicker from "../components/VarietyPicker";
import { BigButton, PhoneShell } from "../components/ui";
import AnalyzeHeader from "../components/analyze/AnalyzeHeader";
import AnalyzingScreen from "../components/analyze/AnalyzingScreen";
import CaptureInputs from "../components/analyze/CaptureInputs";
import ConnectionStatus from "../components/analyze/ConnectionStatus";
import KnockStep from "../components/analyze/KnockStep";
import PhotoStep from "../components/analyze/PhotoStep";
import QuotaBlockedCard from "../components/analyze/QuotaBlockedCard";
import ReviewStep from "../components/analyze/ReviewStep";
import StepProgress from "../components/analyze/StepProgress";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { useOfflineQueue } from "../hooks/useOfflineQueue";
import {
  EMPTY_PHOTOS,
  PHOTO_STEPS,
  analyzeCapture,
  photoTitleKey,
  type PhotoKey,
  type Photos,
} from "../lib/capture";
import { loadActiveLot, saveActiveLot } from "../lib/lots";
import { checkPhoto, type PhotoIssue } from "../lib/photoQuality";
import { fileToThumbnail } from "../lib/storage";
import type { VarietyId } from "../lib/varieties";

/** Wizard steps, in order. */
const STEPS = [
  "analyze.stepVariety",
  "analyze.stepPhotos",
  "analyze.stepKnock",
  "analyze.stepReview",
];
const [VARIETY, PHOTOS, KNOCK, REVIEW] = [0, 1, 2, 3];

/** Home screen: a 4-step wizard — variety → 3 photos → knock sound → review & send. */
export default function Analyze() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, addRecord, quota } = useApp();
  const toast = useToast();

  const [step, setStep] = useState(VARIETY);
  const [variety, setVariety] = useState<VarietyId | null>(null);
  const [photos, setPhotos] = useState<Photos>(EMPTY_PHOTOS);
  // Quality warning per photo (dark / bright / blurry); null when it looks fine.
  const [issues, setIssues] = useState<
    Partial<Record<PhotoKey, PhotoIssue | null>>
  >({});
  const [cameraFor, setCameraFor] = useState<PhotoKey | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const photoInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const audioInput = useRef<HTMLInputElement>(null);

  // Merchant batch mode: analyses are filed under the active lot.
  const isMerchant = user?.role === "middleman";
  const [lot, setLot] = useState<string | null>(() =>
    isMerchant ? loadActiveLot() : null,
  );
  function changeLot(next: string | null) {
    setLot(next);
    saveActiveLot(next);
  }

  const recorder = useAudioRecorder({
    onRecorded: () => toast.show(t("analyze.recordedToast")),
    onUploaded: () => toast.show(t("analyze.uploadedToast")),
  });

  const queue = useOfflineQueue({
    blocked: quota.blocked,
    onRecord: addRecord,
    onSent: (count) => toast.show(t("offline.sentToast", { count })),
  });

  const photosDone = PHOTO_STEPS.filter((s) => photos[s.key]).length;
  const ready = photosDone === 3 && !!recorder.audio;

  /** Store a photo for a slot, then check it and warn if it's too dark/blurry. */
  function setPhoto(key: PhotoKey, url: string) {
    setPhotos((p) => ({ ...p, [key]: url }));
    setIssues((i) => ({ ...i, [key]: null }));
    checkPhoto(url).then((issue) => {
      setIssues((i) => ({ ...i, [key]: issue }));
      if (issue) toast.show(t(`photoQuality.${issue}`), "warning");
      else
        toast.show(
          t("analyze.photoTakenToast", { title: t(photoTitleKey(key)) }),
        );
    });
  }

  async function onPhotoPicked(key: PhotoKey, file: File | undefined) {
    if (!file) return;
    try {
      setPhoto(key, await fileToThumbnail(file));
    } catch {
      toast.show(t("analyze.readImgError"), "error");
    }
  }

  // Prefer the in-app live camera (getUserMedia), which only works in a secure
  // context (HTTPS / localhost). On plain HTTP — e.g. the dev server opened by
  // its LAN IP — fall back to the native camera input, which still opens the
  // rear camera directly instead of an upload prompt.
  function openCapture(key: PhotoKey) {
    if (window.isSecureContext && !!navigator.mediaDevices?.getUserMedia)
      setCameraFor(key);
    else photoInputs.current[`${key}-cam`]?.click();
  }

  function resetCapture() {
    setPhotos(EMPTY_PHOTOS);
    setIssues({});
    recorder.clear();
    setStep(PHOTOS);
  }

  async function submit() {
    if (!ready || quota.blocked || analyzing) return;
    const capture = {
      photos: {
        stem: photos.stem!,
        body: photos.body!,
        bottom: photos.bottom!,
      },
      audio: recorder.audio!,
      variety,
      lot,
    };
    if (!navigator.onLine) {
      if (!queue.enqueue(capture)) {
        toast.show(t("offline.fullToast"), "error");
        return;
      }
      resetCapture();
      toast.show(t("offline.queuedToast"));
      return;
    }
    setAnalyzing(true);
    try {
      const record = await analyzeCapture(capture);
      if (!record) {
        toast.show(t("analyze.notDurianToast"), "warning");
        setAnalyzing(false);
        return;
      }
      addRecord(record);
      navigate(`/app/analysis/${record.id}`);
    } catch {
      toast.show(t("analyze.aiError"), "error");
      setAnalyzing(false);
    }
  }

  if (analyzing) return <AnalyzingScreen />;

  const canNext =
    step === VARIETY ||
    (step === PHOTOS && photosDone === 3) ||
    (step === KNOCK && !!recorder.audio && !recorder.recording);
  const blockedHint =
    step === PHOTOS && photosDone < 3
      ? t("analyze.needPhotos")
      : step === KNOCK && !recorder.audio
        ? t("analyze.needKnock")
        : null;
  const quotaCard = quota.blocked && (
    <QuotaBlockedCard
      plan={user?.plan}
      onTopUp={() => navigate("/app/topup")}
      onSeeDetails={() => navigate("/app/profile")}
    />
  );

  return (
    <PhoneShell>
      <AnalyzeHeader name={user?.firstName ?? ""} remaining={quota.remaining} />
      <StepProgress step={step} names={STEPS.map((k) => t(k))} />

      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-3 pt-2">
        <ConnectionStatus
          online={queue.online}
          pendingCount={queue.pending.length}
          flushing={queue.flushing}
          onSendNow={queue.flush}
        />

        {step === VARIETY && (
          <>
            <DueReminders />
            {isMerchant && <LotBar lot={lot} onChange={changeLot} />}
            {quotaCard}
            <VarietyPicker value={variety} onChange={setVariety} />
          </>
        )}
        {step === PHOTOS && (
          <PhotoStep photos={photos} issues={issues} onCapture={openCapture} />
        )}
        {step === KNOCK && (
          <KnockStep
            recorder={recorder}
            onUpload={() => audioInput.current?.click()}
          />
        )}
        {step === REVIEW && (
          <>
            {quotaCard}
            <ReviewStep
              variety={variety}
              photos={photos}
              issues={issues}
              audio={recorder.audio}
              onEditVariety={() => setStep(VARIETY)}
              onEditPhotos={() => setStep(PHOTOS)}
            />
          </>
        )}

        <CaptureInputs
          photoInputs={photoInputs}
          audioInput={audioInput}
          onPhoto={onPhotoPicked}
          onAudio={recorder.loadFile}
        />
      </main>

      {/* Back / Next — always in the same spot above the tab bar. */}
      <div className="space-y-1.5 border-t-2 border-leaf-100 bg-cream px-4 py-2.5">
        {blockedHint && (
          <p className="text-center text-base font-bold text-bark-500 short:hidden">
            {blockedHint}
          </p>
        )}
        <div className="flex gap-2">
          {step > VARIETY && (
            <BigButton
              variant="outline"
              onClick={() => setStep(step - 1)}
              aria-label={t("analyze.back")}
              className="w-auto! shrink-0 px-4"
            >
              <span className="inline-flex items-center gap-1">
                <ArrowLeft size={22} />
                {/* On the last step the send button needs the room. */}
                <span
                  className={
                    step < REVIEW
                      ? ""
                      : "hidden [@media(min-width:400px)]:inline"
                  }
                >
                  {t("analyze.back")}
                </span>
              </span>
            </BigButton>
          )}
          {step < REVIEW ? (
            <BigButton onClick={() => setStep(step + 1)} disabled={!canNext}>
              <span className="inline-flex items-center justify-center gap-1">
                {t("analyze.next")} <ArrowRight size={22} />
              </span>
            </BigButton>
          ) : (
            <BigButton onClick={submit} disabled={!ready || quota.blocked}>
              <span className="inline-flex items-center justify-center gap-2">
                {queue.online ? (
                  <ScanSearch size={28} />
                ) : (
                  <CloudOff size={26} />
                )}
                {queue.online ? t("analyze.submitReady") : t("offline.submit")}
              </span>
            </BigButton>
          )}
        </div>
      </div>

      {cameraFor && (
        <CameraCapture
          title={t(photoTitleKey(cameraFor))}
          onCapture={(url) => {
            setPhoto(cameraFor, url);
            setCameraFor(null);
          }}
          onPickFromDevice={() => {
            const key = cameraFor;
            setCameraFor(null);
            setTimeout(() => photoInputs.current[`${key}-gal`]?.click(), 0);
          }}
          onClose={() => setCameraFor(null)}
        />
      )}

      <BottomNav />
    </PhoneShell>
  );
}
