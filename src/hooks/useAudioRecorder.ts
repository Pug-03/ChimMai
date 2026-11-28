import { useEffect, useRef, useState } from "react";

import { blobToDataUrl } from "../lib/storage";

interface UseAudioRecorderOptions {
  /** Called once a recording finishes and is stored as a data URL. */
  onRecorded?: () => void;
  /** Called after an audio file is loaded from the device. */
  onUploaded?: () => void;
}

export interface AudioRecorder {
  /** Recorded/uploaded clip as a data URL, or null when none yet. */
  audio: string | null;
  /** Whether a recording is currently in progress. */
  recording: boolean;
  /** Elapsed seconds of the current recording. */
  seconds: number;
  /** True when the microphone could not be opened. */
  error: boolean;
  /** Start recording from the microphone. */
  start: () => Promise<void>;
  /** Stop the in-progress recording. */
  stop: () => void;
  /** Load an audio clip from a picked file instead of recording. */
  loadFile: (file: File | undefined) => Promise<void>;
  /** Forget the current clip (e.g. after it was queued for later). */
  clear: () => void;
}

/**
 * Encapsulates microphone recording (via `MediaRecorder`) and file upload of a
 * knock-sound clip, exposing the clip as a data URL plus recording UI state.
 * Tracks and timers are cleaned up on unmount.
 */
export function useAudioRecorder({
  onRecorded,
  onUploaded,
}: UseAudioRecorderOptions = {}): AudioRecorder {
  const [audio, setAudio] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function start() {
    setError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setAudio(await blobToDataUrl(blob));
        onRecorded?.();
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError(true);
    }
  }

  function stop() {
    recorderRef.current?.stop();
    setRecording(false);
    window.clearInterval(timerRef.current);
  }

  async function loadFile(file: File | undefined) {
    if (!file) return;
    setAudio(await blobToDataUrl(file));
    onUploaded?.();
  }

  function clear() {
    setAudio(null);
  }

  return { audio, recording, seconds, error, start, stop, loadFile, clear };
}
