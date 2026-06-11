import type { Plan } from "./types";

/** Registration draft kept in sessionStorage while the user walks
 *  through form -> verify -> package -> payment. */
export interface RegistrationDraft {
  firstName: string;
  lastName: string;
  shopName: string;
  email: string;
  shopPhoto?: string;
  shopLocation?: string;
  commercialRegNo?: string;
  plan?: Plan;
}

const KEY = "duriansense.draft";

export function loadDraft(): RegistrationDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RegistrationDraft) : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: RegistrationDraft) {
  sessionStorage.setItem(KEY, JSON.stringify(draft));
}

export function clearDraft() {
  sessionStorage.removeItem(KEY);
}
