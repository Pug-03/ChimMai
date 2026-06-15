import type { Plan } from "./types";

/** Registration draft kept in sessionStorage while the user walks
 *  through form -> verify -> package -> payment. */
export interface RegistrationDraft {
  firstName: string;
  lastName: string;
  shopName: string;
  phone: string;
  shopPhoto?: string;
  shopLocation?: string;
  commercialRegNo?: string;
  plan?: Plan;
}

const KEY = "duriansense.draft";

/** Read the in-progress registration draft from sessionStorage, if any. */
export function loadDraft(): RegistrationDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RegistrationDraft) : null;
  } catch {
    return null;
  }
}

/** Persist the registration draft so it survives the multi-step flow. */
export function saveDraft(draft: RegistrationDraft) {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

/** Discard the registration draft once signup completes or is abandoned. */
export function clearDraft() {
  sessionStorage.removeItem(KEY);
}
