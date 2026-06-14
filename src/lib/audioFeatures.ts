/**
 * Knock-sound feature extraction (Feature 2).
 *
 * Claude can't ingest raw audio, so we summarize the recorded knock into a few
 * acoustic numbers in the browser (Web Audio API) and send those to the model
 * alongside the photos. The model interprets them — a lower, faster-decaying,
 * "hollower" thunk generally means a riper durian; a high, long-ringing tap
 * means a denser, less ripe one.
 */
export interface KnockFeatures {
  /** Clip length in seconds. */
  durationSec: number;
  /** Number of distinct taps detected. */
  knockCount: number;
  /** Overall loudness (RMS, 0–1). */
  rms: number;
  /** Zero-crossing rate (Hz) — a cheap brightness/pitch proxy. */
  brightnessHz: number;
  /** How quickly energy falls after the loudest tap. */
  decay: "fast" | "medium" | "slow";
}

type WindowWithWebkitAudio = Window &
  typeof globalThis & { webkitAudioContext?: typeof AudioContext };

export async function extractKnockFeatures(
  dataUrl: string,
): Promise<KnockFeatures | null> {
  try {
    const buf = await (await fetch(dataUrl)).arrayBuffer();
    const Ctx =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    let audio: AudioBuffer;
    try {
      audio = await ctx.decodeAudioData(buf);
    } finally {
      void ctx.close();
    }

    const data = audio.getChannelData(0);
    const sr = audio.sampleRate;
    const n = data.length;
    if (n === 0) return null;

    // RMS loudness + zero-crossing count over the whole clip.
    let sumSq = 0;
    let crossings = 0;
    let peak = 0;
    let peakIdx = 0;
    for (let i = 0; i < n; i++) {
      const s = data[i];
      sumSq += s * s;
      if (i > 0 && (data[i - 1] < 0) !== (s < 0)) crossings++;
      const a = Math.abs(s);
      if (a > peak) {
        peak = a;
        peakIdx = i;
      }
    }
    const rms = Math.sqrt(sumSq / n);
    const brightnessHz = (crossings * sr) / (2 * n);

    // Count taps: short-window energy peaks above a fraction of the max,
    // with a refractory gap so one knock isn't counted several times.
    const win = Math.max(1, Math.floor(sr * 0.02)); // 20 ms
    const energies: number[] = [];
    for (let i = 0; i < n; i += win) {
      let e = 0;
      for (let j = i; j < Math.min(i + win, n); j++) e += data[j] * data[j];
      energies.push(e / win);
    }
    const maxE = Math.max(...energies, 1e-9);
    const thresh = maxE * 0.25;
    let knockCount = 0;
    let refractory = 0;
    for (const e of energies) {
      if (refractory > 0) {
        refractory--;
        continue;
      }
      if (e >= thresh) {
        knockCount++;
        refractory = Math.ceil(0.08 / 0.02); // ~80 ms gap between taps
      }
    }
    knockCount = Math.max(1, knockCount);

    // Decay: how far energy drops 120 ms after the loudest tap.
    const after = Math.min(n - 1, peakIdx + Math.floor(sr * 0.12));
    const tailRatio = Math.abs(data[after]) / (peak || 1);
    const decay: KnockFeatures["decay"] =
      tailRatio < 0.15 ? "fast" : tailRatio < 0.4 ? "medium" : "slow";

    return {
      durationSec: Math.round(audio.duration * 100) / 100,
      knockCount,
      rms: Math.round(rms * 1000) / 1000,
      brightnessHz: Math.round(brightnessHz),
      decay,
    };
  } catch {
    return null;
  }
}
