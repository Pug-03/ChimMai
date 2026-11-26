/** Cheap on-device photo checks so blurry or dark shots are retaken before
 *  they're sent to the AI. Works on raw RGBA pixels so it is easy to test. */

export interface Pixels {
  data: Uint8ClampedArray | number[];
  width: number;
  height: number;
}

export type PhotoIssue = "dark" | "bright" | "blurry";

/** Mean brightness below this (0–255) reads as "too dark". */
export const DARK_THRESHOLD = 60;
/** Mean brightness above this reads as blown out. */
export const BRIGHT_THRESHOLD = 225;
/** Laplacian variance below this reads as blurry (tuned on 160px samples). */
export const BLUR_THRESHOLD = 60;

function luma(data: Pixels["data"], i: number): number {
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
}

/** Mean brightness and sharpness (variance of the Laplacian) of an image. */
export function measurePixels({ data, width, height }: Pixels): {
  brightness: number;
  sharpness: number;
} {
  const gray = new Float32Array(width * height);
  let sum = 0;
  for (let p = 0; p < width * height; p++) {
    const y = luma(data, p * 4);
    gray[p] = y;
    sum += y;
  }
  const brightness = sum / (width * height || 1);

  let n = 0;
  let mean = 0;
  let m2 = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width] - 4 * gray[i];
      n++;
      const d = lap - mean;
      mean += d / n;
      m2 += d * (lap - mean);
    }
  }
  const sharpness = n > 1 ? m2 / (n - 1) : 0;
  return { brightness, sharpness };
}

/** The most important problem with a photo, or null when it looks fine. */
export function photoIssue(m: { brightness: number; sharpness: number }): PhotoIssue | null {
  if (m.brightness < DARK_THRESHOLD) return "dark";
  if (m.brightness > BRIGHT_THRESHOLD) return "bright";
  if (m.sharpness < BLUR_THRESHOLD) return "blurry";
  return null;
}

/** Downscale a drawable to ~160px and read its pixels (browser only). */
export function samplePixels(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  size = 160,
): Pixels | null {
  if (!srcWidth || !srcHeight) return null;
  const scale = Math.min(1, size / Math.max(srcWidth, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, width, height);
  return { data: ctx.getImageData(0, 0, width, height).data, width, height };
}

/** Check a data-URL image (e.g. a captured thumbnail). Resolves null on error. */
export function checkPhoto(dataUrl: string): Promise<PhotoIssue | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const px = samplePixels(img, img.naturalWidth, img.naturalHeight);
      resolve(px ? photoIssue(measurePixels(px)) : null);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
