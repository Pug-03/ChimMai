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

// RMS loudness, zero-crossing brightness (Hz), and the loudest-sample index.
function loudnessProfile(data: Float32Array, sampleRate: number) {
  const n = data.length;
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
  return {
    rms: Math.sqrt(sumSq / n),
    brightnessHz: (crossings * sampleRate) / (2 * n),
    peak,
    peakIdx,
  };
}

// Count taps: short-window energy peaks above a fraction of the max, with a
// refractory gap so one knock isn't counted several times.
function countTaps(data: Float32Array, sampleRate: number): number {
  const n = data.length;
  const win = Math.max(1, Math.floor(sampleRate * 0.02)); // 20 ms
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
  return Math.max(1, knockCount);
}

// Decay: how far energy drops 120 ms after the loudest tap.
function decayClass(
  data: Float32Array,
  sampleRate: number,
  peakIdx: number,
  peak: number,
): KnockFeatures["decay"] {
  const after = Math.min(data.length - 1, peakIdx + Math.floor(sampleRate * 0.12));
  const tailRatio = Math.abs(data[after]) / (peak || 1);
  return tailRatio < 0.15 ? "fast" : tailRatio < 0.4 ? "medium" : "slow";
}

/**
 * Decode a recorded knock clip (a data URL) and summarize it into the handful
 * of acoustic features the model reads. Returns null when Web Audio is
 * unavailable or the clip cannot be decoded.
 */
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
    if (data.length === 0) return null;

    const { rms, brightnessHz, peak, peakIdx } = loudnessProfile(data, sr);
    const knockCount = countTaps(data, sr);
    const decay = decayClass(data, sr, peakIdx, peak);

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
