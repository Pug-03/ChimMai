export type Role = "middleman" | "consumer";

export type Plan = "trial" | "month1" | "month2" | "consumer";

export interface User {
  role: Role;
  /** Middleman: first name; Consumer: nickname */
  firstName: string;
  lastName?: string;
  shopName?: string;
  email: string;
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

export const PLAN_INFO: Record<Plan, { label: string; limitText: string }> = {
  trial: { label: "ทดลองใช้ฟรี", limitText: "วิเคราะห์ได้ 5 ลูก" },
  month1: { label: "แพ็กเกจ 1 เดือน", limitText: "ไม่จำกัดจำนวน" },
  month2: { label: "แพ็กเกจ 2 เดือน (โปรโมชั่น)", limitText: "ไม่จำกัดจำนวน" },
  consumer: { label: "ผู้ใช้ทั่วไป (ฟรี)", limitText: "10 ลูกต่อสัปดาห์" },
};

export const TRIAL_LIMIT = 5;
export const FREE_WEEKLY_LIMIT = 10;
