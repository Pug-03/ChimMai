import { analyzeDurian } from "./ai";
import { extractKnockFeatures } from "./audioFeatures";
import { formatAnalysisMessage } from "./mockAi";
import type { PendingAnalysis } from "./pending";
import type { AnalysisRecord, AnalysisResult } from "./types";
import type { VarietyId } from "./varieties";

export type PhotoKey = "stem" | "body" | "bottom";
export type Photos = Record<PhotoKey, string | null>;

/** The three photo angles, in capture order. */
export const PHOTO_STEPS: { key: PhotoKey; no: number; titleKey: string; hintKey: string }[] = [
  { key: "stem", no: 1, titleKey: "analyze.photoStem", hintKey: "analyze.photoStemHint" },
  { key: "body", no: 2, titleKey: "analyze.photoBody", hintKey: "analyze.photoBodyHint" },
  { key: "bottom", no: 3, titleKey: "analyze.photoBottom", hintKey: "analyze.photoBottomHint" },
];

export const EMPTY_PHOTOS: Photos = { stem: null, body: null, bottom: null };

/** i18n title key for a photo angle. */
export function photoTitleKey(key: PhotoKey): string {
  return PHOTO_STEPS.find((s) => s.key === key)!.titleKey;
}

/** Everything one analysis needs (also the shape queued while offline). */
export type Capture = Omit<PendingAnalysis, "id" | "createdAt">;

/** Build a history record (with a fresh id) from a completed analysis. */
export function buildAnalysisRecord(capture: Capture, result: AnalysisResult): AnalysisRecord {
  return {
    ...(capture.lot ? { lot: capture.lot } : {}),
    ...(capture.variety ? { variety: capture.variety as VarietyId } : {}),
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    photos: capture.photos,
    audio: capture.audio,
    result,
    chat: [{ from: "ai", text: formatAnalysisMessage(result), time: Date.now() }],
  };
}

/** Analyse one capture; null when the AI says it isn't a real durian (nothing is recorded). */
export async function analyzeCapture(capture: Capture): Promise<AnalysisRecord | null> {
  // The model can't hear audio, so summarise the knock sound for it.
  const knock = capture.audio ? await extractKnockFeatures(capture.audio) : null;
  const result = await analyzeDurian(capture.photos, knock, capture.variety);
  return result.isRealDurian ? buildAnalysisRecord(capture, result) : null;
}
