/** A point on the map. */
export interface LatLng {
  lat: number;
  lng: number;
}

export type Role = "middleman" | "consumer";

/** Paid merchant plans: small shop (2 devices) vs large shop (3-5 devices),
 *  in a 1-month regular tier and a 2-month promo tier. */
export type MerchantPlan =
  | "month1_small"
  | "month1_large"
  | "month2_small"
  | "month2_large";

export type Plan = "trial" | MerchantPlan | "consumer";

export interface User {
  role: Role;
  /** Middleman: first name; Consumer: nickname */
  firstName: string;
  lastName?: string;
  shopName?: string;
  phone: string;
  email?: string;
  shopPhoto?: string; // data URL
  shopLocation?: string;
  /** Middleman: pinned shop position, shown to customers on the shop map. */
  shopCoords?: LatLng;
  commercialRegNo?: string;
  plan: Plan;
  /** Consumer top-up: lifetime extra analyses purchased (never expire). */
  bonusQuota?: number;
  /** Consumer top-up: how many of the purchased extras have been used. */
  bonusUsed?: number;
  createdAt: number;
}

export interface ChatMessage {
  from: "ai" | "user";
  text: string;
  time: number;
}

export interface AnalysisResult {
  /** Feature 1: whether the photos actually show a real durian. */
  isRealDurian: boolean;
  /** Confidence (0–100) that the subject is a real durian. */
  realConfidence: number;
  ripenessPercent: number;
  ripenessLabel: string;
  daysToEat: string;
  /** Whole days from the analysis until the fruit is best to eat (0 = now).
   *  Optional because records saved before this field existed lack it. */
  eatInDays?: number;
  suggestion: string;
  knockNote: string;
  summary: string;
}

export interface AnalysisRecord {
  id: string;
  createdAt: number;
  photos: { stem: string; body: string; bottom: string }; // data URLs (thumbnails)
  audio?: string; // data URL
  result: AnalysisResult;
  chat: ChatMessage[];
  /** "Remind me when it's ready": when to remind, and whether it was dismissed. */
  reminder?: { at: number; done?: boolean };
  /** Variety the user picked before analysing (see lib/varieties). */
  variety?: string;
  /** Merchant batch ("lot") this fruit was checked in, if any. */
  lot?: string;
  /** What the user found when they cut the fruit open (ground truth for the AI). */
  outcome?: { verdict: OutcomeVerdict; photo?: string; at: number };
}

export type OutcomeVerdict = "unripe" | "perfect" | "overripe";

/** A reason a merchant gave when cancelling their package — kept so the
 *  product can be improved. `detail` carries free text for the "other" reason. */
export interface CancelFeedback {
  reason: string;
  detail?: string;
  plan: Plan;
  createdAt: number;
}

// Plan display text now lives in the i18n `plans.*` keys (see src/i18n).

export const TRIAL_LIMIT = 5;
export const FREE_WEEKLY_LIMIT = 4;
/** Consumer top-up: extra lifetime analyses granted per 39 THB purchase. */
export const CONSUMER_TOPUP_AMOUNT = 5;
