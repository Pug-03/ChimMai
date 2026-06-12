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
import { BigButton, Card, PhoneShell } from "../components/ui";
import BottomNav from "../components/BottomNav";
import Mascot from "../components/Mascot";
import DurianGuide from "../components/DurianGuide";
import CameraCapture from "../components/CameraCapture";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { blobToDataUrl, fileToThumbnail } from "../lib/storage";
import { analyzeDurian, formatAnalysisMessage } from "../lib/mockAi";
import { FREE_WEEKLY_LIMIT } from "../lib/types";

type PhotoKey = "stem" | "body" | "bottom";

const PHOTO_STEPS: { key: PhotoKey; no: number; title: string; hint: string }[] = [
  { key: "stem", no: 1, title: "ขั้ว (ด้านบน)", hint: "ถ่ายให้เห็นก้านชัดๆ" },
  { key: "body", no: 2, title: "กลางลูก (ทั้งลูก)", hint: "ถ่ายให้เห็นทั้งลูก" },
  { key: "bottom", no: 3, title: "ก้น (ด้านล่าง)", hint: "ถ่ายให้เห็นปากปลิงก้นลูก" },
];

export default function Analyze() {
  const navigate = useNavigate();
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
      toast.show(`ถ่ายรูป${PHOTO_STEPS.find((s) => s.key === key)?.title} แล้ว`);
    } catch {
      alert("อ่านรูปไม่สำเร็จ ลองใหม่อีกครั้งนะครับ");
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
        toast.show("บันทึกเสียงเคาะแล้ว");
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
      setMicError(
        "เปิดไมโครโฟนไม่ได้ กรุณาอนุญาตการใช้ไมค์ หรืออัปโหลดไฟล์เสียงแทน"
      );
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
    toast.show("อัปโหลดเสียงแล้ว");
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
            น้องทุเรียนกำลังวิเคราะห์...
          </h2>
          <p className="text-xl text-bark-500">
            ดูรูปขั้ว ผิว ก้นลูก และฟังเสียงเคาะอยู่ครับ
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
            สวัสดีคุณ{user?.firstName}
          </h1>
          <p className="text-sm text-leaf-100">มาวิเคราะห์ทุเรียนกันเถอะ</p>
        </div>
        {quota.remaining !== null && (
          <span className="rounded-full bg-white/20 px-3 py-1.5 text-base font-bold">
            เหลือ {quota.remaining} ลูก
          </span>
        )}
      </header>

      <main className="flex-1 space-y-4 px-4 pb-28 pt-4">
        {!quota.blocked && (
          <Card className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold">ความพร้อม</span>
              <span
                className={`text-lg font-extrabold ${
                  ready ? "text-leaf-700" : "text-bark-500"
                }`}
              >
                {ready ? "พร้อมส่งแล้ว!" : `${readyCount}/4 อย่าง`}
              </span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-leaf-100">
              <div
                className="h-full rounded-full bg-leaf-600 transition-all"
                style={{ width: `${(readyCount / 4) * 100}%` }}
              />
            </div>
            <p className="text-base text-bark-500">
              {ready
                ? "กดปุ่มสีน้ำตาลด้านล่างเพื่อให้ AI วิเคราะห์ได้เลย"
                : "ถ่ายรูป 3 มุม และอัดเสียงเคาะ 1 ครั้ง"}
            </p>
          </Card>
        )}

        {quota.blocked && (
          <Card className="space-y-3 border-2 border-red-200 bg-red-50 text-center">
            <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-red-600">
              <AlertTriangle size={24} /> สิทธิ์วิเคราะห์ของคุณหมดแล้ว
            </p>
            <p className="text-lg text-bark-700">
              {user?.plan === "trial"
                ? "แพ็กเกจทดลองใช้ครบ 5 ลูกแล้ว อัปเกรดเพื่อใช้งานต่อแบบไม่จำกัด"
                : `สัปดาห์นี้ใช้ครบ ${FREE_WEEKLY_LIMIT} ลูกแล้ว รอเริ่มนับใหม่วันจันทร์ หรือดูประวัติเดิมได้`}
            </p>
            <BigButton variant="secondary" onClick={() => navigate("/app/profile")}>
              ดูรายละเอียดที่โปรไฟล์
            </BigButton>
          </Card>
        )}

        {/* Step 1: photos */}
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-leaf-600 text-lg text-white">
              1
            </span>
            ถ่ายรูป 3 มุม ({photosDone}/3)
          </h2>
          <p className="text-lg text-bark-500">
            ถ่ายตามลำดับ ดูภาพตัวอย่างวงสีแดงเป็นแนวทาง
          </p>
          <p className="flex items-center gap-1.5 rounded-xl bg-leaf-50 px-3 py-2 text-base font-bold text-leaf-700">
            <Camera size={18} className="shrink-0" />
            กล้องจะเปิดในแอป ถ่ายแล้วอัปโหลดทันที ไม่บันทึกลงเครื่อง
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
                  {s.no}. {s.title}
                  {photos[s.key] && (
                    <Check size={20} className="text-leaf-600" strokeWidth={3} />
                  )}
                </div>
                <div className="text-base text-bark-500">{s.hint}</div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCameraFor(s.key)}
                    className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-leaf-600 px-2 text-base font-bold text-white active:bg-leaf-700"
                  >
                    <Camera size={20} /> ถ่ายรูป
                  </button>
                  <button
                    type="button"
                    onClick={() => inputRefs.current[`${s.key}-gal`]?.click()}
                    className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-husk-300 px-2 text-base font-bold text-bark-800 active:bg-husk-400"
                  >
                    <ImagePlus size={20} /> จากเครื่อง
                  </button>
                </div>
              </div>
              {photos[s.key] && (
                <img
                  src={photos[s.key]!}
                  alt={`รูป${s.title}`}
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
            อัดเสียงเคาะ
            {audio && <Check size={22} className="text-leaf-600" strokeWidth={3} />}
          </h2>
          <p className="text-lg text-bark-500">
            ใช้ด้ามมีดหรือนิ้วงอ เคาะกลางลูก 3–5 ครั้งใกล้ไมค์
          </p>

          {recording ? (
            <div className="space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-extrabold text-red-600">
                <span className="h-4 w-4 animate-pulse rounded-full bg-red-600" />
                กำลังอัด... {recSeconds} วินาที
              </div>
              <button
                type="button"
                onClick={stopRecording}
                className="animate-rec mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500 text-white shadow-lg active:bg-red-600"
                aria-label="หยุดอัดเสียง"
              >
                <Square size={40} fill="currentColor" />
              </button>
              <p className="text-lg font-bold text-bark-500">แตะเพื่อหยุดอัด</p>
            </div>
          ) : (
            <>
              {audio && (
                <div className="space-y-2 rounded-2xl bg-leaf-50 p-3">
                  <p className="flex items-center gap-2 text-lg font-bold text-leaf-800">
                    <Headphones size={20} /> ฟังเสียงที่อัดไว้ — ชัดไหม?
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
                  {audio ? "อัดใหม่อีกครั้ง" : "เริ่มอัดเสียงเคาะ"}
                </span>
              </BigButton>
              <label className="block min-h-12 w-full cursor-pointer text-center text-lg font-bold text-leaf-700 underline">
                หรืออัปโหลดไฟล์เสียงจากเครื่อง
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
              <ScanSearch size={28} /> ส่งให้ AI วิเคราะห์เลย!
            </span>
          ) : (
            "ถ่ายรูปครบ 3 มุม + อัดเสียงก่อนนะ"
          )}
        </BigButton>
      </main>

      {cameraFor && (
        <CameraCapture
          title={PHOTO_STEPS.find((s) => s.key === cameraFor)?.title ?? ""}
          onCapture={(url) => {
            setPhotos((p) => ({ ...p, [cameraFor]: url }));
            toast.show(
              `ถ่ายรูป${PHOTO_STEPS.find((s) => s.key === cameraFor)?.title} แล้ว`
            );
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
