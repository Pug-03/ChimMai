import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { measurePixels, photoIssue, samplePixels, type PhotoIssue } from "../lib/photoQuality";

/**
 * In-app camera capture. Opens the live camera with getUserMedia, lets the
 * user press a shutter to grab a single frame into memory, and returns it as
 * a downscaled JPEG data URL. Nothing is written to the device's photo
 * gallery — the frame only ever lives in the app.
 */
export default function CameraCapture({
  title,
  onCapture,
  onPickFromDevice,
  onClose,
}: {
  title: string;
  onCapture: (dataUrl: string) => void;
  onPickFromDevice: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  // Live quality hint, refreshed a few times a second while the camera runs.
  const [live, setLive] = useState<PhotoIssue | "ok" | null>(null);

  useEffect(() => {
    let active = true;
    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setReady(true);
      } catch (e) {
        // Surface the real reason (NotAllowedError = permission denied,
        // NotFoundError = no camera, NotReadableError = camera in use, etc.)
        // so the failure can be diagnosed from the console.
        console.warn("getUserMedia failed:", e);
        setError(t("camera.error"));
      }
    }
    start();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const v = videoRef.current;
      if (!v || !v.videoWidth) return;
      const px = samplePixels(v, v.videoWidth, v.videoHeight);
      if (px) setLive(photoIssue(measurePixels(px)) ?? "ok");
    }, 700);
    return () => window.clearInterval(id);
  }, [ready]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    // Capture the largest CENTERED SQUARE of the frame so the durian sits in
    // the middle and nearly fills the shot (a top-down framing), regardless of
    // the camera's native aspect ratio. This matches the on-screen guide.
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;
    const out = Math.min(side, 640);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, side, side, 0, 0, out, out);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
    stopCamera();
    onCapture(dataUrl);
  }

  function close() {
    stopCamera();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Top bar */}
      <div className="flex items-center gap-2 px-4 py-3 text-white">
        <button
          type="button"
          aria-label={t("camera.close")}
          onClick={close}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 active:bg-white/35"
        >
          <X size={26} />
        </button>
        <h2 className="flex-1 truncate text-xl font-extrabold">
          {t("camera.titlePrefix", { title })}
        </h2>
      </div>

      {/* Live preview */}
      <div className="relative flex-1 overflow-hidden">
        {error ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 px-8 text-center text-white">
            <Camera size={64} className="opacity-70" />
            <p className="text-xl font-bold leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onPickFromDevice();
              }}
              className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-xl font-bold text-bark-800 active:bg-husk-100"
            >
              <ImagePlus size={24} /> {t("camera.pickInstead")}
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
                {t("camera.opening")}
              </div>
            )}

            {/* Centered square framing guide: place the whole durian inside,
                shooting top-down so it nearly fills the frame. */}
            {ready && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  className="aspect-square rounded-3xl border-4 border-white/85 shadow-[0_0_0_2000px_rgba(0,0,0,0.4)]"
                  style={{ width: "min(88%, 60vh)" }}
                />
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 top-4 flex flex-col items-center gap-2 px-4 text-center">
              <span className="rounded-full bg-black/55 px-4 py-2 text-base font-bold text-white">
                {t("camera.noSave")}
              </span>
              <span className="rounded-full bg-black/55 px-4 py-1.5 text-sm font-bold text-white">
                {t("camera.framingHint")}
              </span>
              {live && (
                <span
                  role="status"
                  className={`rounded-full px-4 py-1.5 text-base font-bold ${
                    live === "ok" ? "bg-leaf-600 text-white" : "bg-husk-300 text-bark-800"
                  }`}
                >
                  {live === "ok"
                    ? t("photoQuality.liveOk")
                    : t(`photoQuality.live${live[0].toUpperCase()}${live.slice(1)}`)}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Shutter */}
      {!error && (
        <div className="flex items-center justify-center gap-8 bg-black px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={capture}
            disabled={!ready}
            aria-label={t("camera.shutter")}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-white ring-4 ring-white/40 ring-offset-4 ring-offset-black active:scale-95 disabled:opacity-50"
          >
            <Camera size={34} className="text-bark-800" />
          </button>
        </div>
      )}
    </div>
  );
}
