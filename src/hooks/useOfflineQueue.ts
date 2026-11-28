import { useEffect, useRef, useState } from "react";
import { analyzeCapture, type Capture } from "../lib/capture";
import { addPending, loadPending, removePending, type PendingAnalysis } from "../lib/pending";
import type { AnalysisRecord } from "../lib/types";

/**
 * Captures taken without a connection wait in a local queue and are analysed
 * automatically when the browser comes back online.
 */
export function useOfflineQueue({
  blocked,
  onRecord,
  onSent,
}: {
  /** Quota exhausted: keep everything queued. */
  blocked: boolean;
  onRecord: (record: AnalysisRecord) => void;
  onSent: (count: number) => void;
}) {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [pending, setPending] = useState<PendingAnalysis[]>(() => loadPending());
  const [flushing, setFlushing] = useState(false);
  const flushingRef = useRef(false);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  async function flush() {
    if (flushingRef.current || blocked) return;
    flushingRef.current = true;
    setFlushing(true);
    let sent = 0;
    for (const p of loadPending()) {
      if (!navigator.onLine) break;
      try {
        const record = await analyzeCapture(p);
        if (record) {
          onRecord(record);
          sent++;
        }
        removePending(p.id);
      } catch {
        break; // keep it queued and try again next time
      }
    }
    setPending(loadPending());
    flushingRef.current = false;
    setFlushing(false);
    if (sent > 0) onSent(sent);
  }

  useEffect(() => {
    if (online && pending.length > 0) flush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  /** Queue a capture; false when storage is full. */
  function enqueue(capture: Capture): boolean {
    const ok = addPending({
      ...capture,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
    });
    if (ok) setPending(loadPending());
    return ok;
  }

  return { online, pending, flushing, flush, enqueue };
}
