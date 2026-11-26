/** Analyses captured while offline, kept until the connection returns. */
export interface PendingAnalysis {
  id: string;
  createdAt: number;
  photos: { stem: string; body: string; bottom: string };
  audio: string;
  variety: string | null;
  lot: string | null;
}

const KEY = "duriansense.pending";

type KV = Pick<Storage, "getItem" | "setItem">;

function store(): KV | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadPending(kv: KV | null = store()): PendingAnalysis[] {
  try {
    const raw = kv?.getItem(KEY);
    return raw ? (JSON.parse(raw) as PendingAnalysis[]) : [];
  } catch {
    return [];
  }
}

/** Persist the queue; returns false when storage is full or unavailable. */
export function savePending(list: PendingAnalysis[], kv: KV | null = store()): boolean {
  try {
    if (!kv) return false;
    kv.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function addPending(item: PendingAnalysis, kv: KV | null = store()): boolean {
  return savePending([...loadPending(kv), item], kv);
}

export function removePending(id: string, kv: KV | null = store()) {
  savePending(
    loadPending(kv).filter((p) => p.id !== id),
    kv,
  );
}
