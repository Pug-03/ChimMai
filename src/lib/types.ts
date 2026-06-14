export type Role = "middleman" | "consumer";

export type Plan = "trial" | "month1" | "month2" | "consumer";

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
  commercialRegNo?: string;
  plan: Plan;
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
}

// Plan display text now lives in the i18n `plans.*` keys (see src/i18n).

export const TRIAL_LIMIT = 5;
export const FREE_WEEKLY_LIMIT = 4;
