import { readyDate } from "./reminder";
import type { AnalysisRecord, User } from "./types";

type T = (key: string, opts?: Record<string, unknown>) => string;

/** Short, human-readable code derived from the record id (shown on the image). */
export function resultCode(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h.toString(36).toUpperCase().padStart(6, "0").slice(-6);
}

export interface CertificateContent {
  title: string;
  label: string;
  ripeness: string;
  lines: string[];
  footer: string[];
}

/** All text on the certificate, in display order. Pure so it can be tested. */
export function certificateContent(
  record: AnalysisRecord,
  user: User | null,
  t: T,
  locale: string,
  now = Date.now(),
): CertificateContent {
  const ready = readyDate(record);
  const day = (d: Date | number) => new Date(d).toLocaleDateString(locale, { dateStyle: "medium" });
  const lines = [
    t("certificate.authentic", { pct: record.result.realConfidence }),
    ...(record.variety
      ? [t("variety.cert", { name: t(`variety.${record.variety}.name`) })]
      : []),
    ready.getTime() <= now
      ? t("certificate.readyNow")
      : t("certificate.readyOn", { date: day(ready) }),
    t("certificate.checkedAt", {
      date: new Date(record.createdAt).toLocaleString(locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    }),
  ];
  if (user?.shopName) lines.push(t("certificate.shop", { name: user.shopName }));
  if (user?.role === "middleman" && user.phone) lines.push(t("certificate.phone", { phone: user.phone }));
  return {
    title: t("certificate.title"),
    label: record.result.ripenessLabel,
    ripeness: t("certificate.ripeness", { percent: record.result.ripenessPercent }),
    lines,
    footer: [t("certificate.code", { code: resultCode(record.id) }), t("certificate.disclaimer")],
  };
}

const W = 1080;
const H = 1350;
const FONT = `"Sarabun", "Noto Sans Thai", system-ui, sans-serif`;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Render the certificate to a PNG blob (browser only). */
export async function renderCertificate(
  content: CertificateContent,
  photo: string,
  dotColor: string,
): Promise<Blob> {
  await Promise.all(
    ["400", "700", "800"].map((w) => document.fonts?.load(`${w} 40px Sarabun`).catch(() => null)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas not supported");

  // Background + header band
  ctx.fillStyle = "#fff8e6";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#856312";
  ctx.fillRect(0, 0, W, 170);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText("DurianSense", 64, 78);
  ctx.font = `700 52px ${FONT}`;
  ctx.fillText(content.title, 64, 140);

  // Photo (square, rounded)
  const img = await loadImage(photo);
  const px = 64;
  const py = 220;
  const ps = 460;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, ps, ps, 36);
  ctx.clip();
  ctx.fillStyle = "#f4e6b3";
  ctx.fillRect(px, py, ps, ps);
  if (img) {
    const side = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, px, py, ps, ps);
  }
  ctx.restore();

  // Ripeness headline, right of photo
  const tx = px + ps + 48;
  ctx.fillStyle = dotColor;
  ctx.beginPath();
  ctx.arc(tx + 18, py + 62, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#49340a";
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText(content.label, tx + 50, py + 84, W - tx - 114);
  ctx.font = `700 52px ${FONT}`;
  ctx.fillStyle = "#694c0e";
  ctx.fillText(content.ripeness, tx, py + 170, W - tx - 64);

  // Detail lines
  ctx.font = `400 44px ${FONT}`;
  ctx.fillStyle = "#3b2a0c";
  let y = py + ps + 110;
  for (const line of content.lines) {
    ctx.fillText(line, 64, y, W - 128);
    y += 76;
  }

  // Footer
  ctx.fillStyle = "#f4e6b3";
  ctx.fillRect(0, H - 150, W, 150);
  ctx.fillStyle = "#694c0e";
  ctx.font = `700 34px ${FONT}`;
  ctx.fillText(content.footer[0], 64, H - 90, W - 128);
  ctx.font = `400 30px ${FONT}`;
  ctx.fillText(content.footer[1], 64, H - 44, W - 128);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
  );
}
