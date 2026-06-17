import type { AnalysisRecord, CancelFeedback, User } from "./types";

const USER_KEY = "duriansense.user";
const HISTORY_KEY = "duriansense.history";
const ACCOUNTS_KEY = "duriansense.accounts";
const CANCEL_FEEDBACK_KEY = "duriansense.cancelFeedback";

/** Registry of users who have registered, kept separately from the active
 *  session so a returning user can log back in after logging out. Keyed by
 *  the phone number's digits, so formatting/country-code spacing don't matter. */
function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** All accounts in the local registry (returning users who can log back in). */
export function loadAccounts(): User[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as User[]) : [];
  } catch {
    return [];
  }
}

/** Add or update the account for this phone number. */
export function saveAccount(user: User) {
  const key = phoneDigits(user.phone);
  if (!key) return;
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => phoneDigits(a.phone) === key);
  if (idx >= 0) accounts[idx] = user;
  else accounts.push(user);
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    /* registry is best-effort; ignore quota failures */
  }
}

/** Find a registered account by phone number, ignoring formatting. */
export function findAccountByPhone(phone: string): User | null {
  const key = phoneDigits(phone);
  if (!key) return null;
  return loadAccounts().find((a) => phoneDigits(a.phone) === key) ?? null;
}

/** Record why a merchant cancelled their package (kept for product feedback). */
export function saveCancelFeedback(entry: CancelFeedback) {
  try {
    const raw = localStorage.getItem(CANCEL_FEEDBACK_KEY);
    const list = raw ? (JSON.parse(raw) as CancelFeedback[]) : [];
    list.push(entry);
    localStorage.setItem(CANCEL_FEEDBACK_KEY, JSON.stringify(list));
  } catch {
    /* feedback log is best-effort; ignore storage failures */
  }
}

/** Load the active session's user, or null when signed out. */
export function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

/** Persist (or clear, when null) the active session's user. */
export function saveUser(user: User | null) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

/** Load the saved analysis history. */
export function loadHistory(): AnalysisRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as AnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

/**
 * Persist the analysis history, shedding the oldest records' media if the
 * ~5MB localStorage quota is exceeded so recent analyses are never lost.
 */
export function saveHistory(records: AnalysisRecord[]) {
  // localStorage has a ~5MB quota; if a save fails, drop the oldest
  // records' media until it fits so recent analyses are never lost.
  const copy = [...records];
  for (;;) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(copy));
      return;
    } catch {
      const oldestWithMedia = [...copy]
        .reverse()
        .find((r) => r.audio || r.photos.stem);
      if (!oldestWithMedia) {
        if (copy.length === 0) return;
        copy.pop();
        continue;
      }
      oldestWithMedia.audio = undefined;
      oldestWithMedia.photos = { stem: "", body: "", bottom: "" };
    }
  }
}

/** Scans counted in the current week (Monday-based) — for the free weekly limit. */
export function scansThisWeek(records: AnalysisRecord[]): number {
  const now = new Date();
  const day = (now.getDay() + 6) % 7; // Monday = 0
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
  return records.filter((r) => r.createdAt >= weekStart.getTime()).length;
}

/** Downscale an image file to a small JPEG data URL so history fits in localStorage. */
export function fileToThumbnail(file: File, maxSize = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas not supported"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("cannot load image"));
    };
    img.src = url;
  });
}

/** Read a Blob/File into a base64 data URL. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
