import i18n from "../i18n";

/** A durian-knowledge topic the "Ask AI" tab can answer offline. */
export interface KnowledgeTopic {
  id: "ripe" | "varieties" | "storage" | "season" | "health" | "price" | "open" | "menu";
  /** Lower-case keywords in Thai / English / Chinese that route a question here. */
  keywords: string[];
}

export const TOPICS: KnowledgeTopic[] = [
  { id: "ripe", keywords: ["สุก", "แก่", "อ่อน", "เคาะ", "ดูยังไง", "เลือก", "ripe", "pick", "choose", "knock", "成熟", "挑", "熟"] },
  { id: "varieties", keywords: ["พันธุ์", "หมอนทอง", "ชะนี", "ก้านยาว", "พวงมณี", "กระดุม", "variety", "varieties", "monthong", "chanee", "品种", "金枕"] },
  { id: "storage", keywords: ["เก็บ", "ตู้เย็น", "แช่แข็ง", "ได้กี่วัน", "store", "storage", "fridge", "freeze", "keep", "保存", "冰箱", "冷冻"] },
  { id: "season", keywords: ["ฤดู", "เดือน", "ช่วงไหน", "หน้า", "season", "month", "when", "季节", "月份"] },
  { id: "health", keywords: ["สุขภาพ", "เหล้า", "แอลกอฮอล์", "เบาหวาน", "ร้อนใน", "แคลอรี่", "อ้วน", "health", "alcohol", "diabetes", "calorie", "健康", "酒", "糖尿病", "热量"] },
  { id: "price", keywords: ["ราคา", "ขาย", "กำไร", "ต่อรอง", "price", "sell", "profit", "价格", "卖", "利润"] },
  { id: "open", keywords: ["แกะ", "ผ่า", "เปิด", "มีด", "open", "cut", "split", "打开", "剥", "切"] },
  { id: "menu", keywords: ["เมนู", "ทำอะไร", "ข้าวเหนียว", "ทอด", "กวน", "recipe", "menu", "cook", "dessert", "做", "菜", "甜品"] },
];

/** Topic cards offered on the empty chat, tailored to who is asking. */
export function suggestedTopics(role: "consumer" | "middleman" | undefined): KnowledgeTopic["id"][] {
  return role === "middleman"
    ? ["ripe", "price", "varieties", "storage", "season", "open"]
    : ["ripe", "varieties", "storage", "health", "open", "menu"];
}

/** Which topic a free-text question is about, if any. */
export function matchTopic(question: string): KnowledgeTopic["id"] | null {
  const q = question.toLowerCase();
  const hit = TOPICS.find((t) => t.keywords.some((k) => q.includes(k)));
  return hit?.id ?? null;
}

/** Offline answer from the built-in knowledge base (used when the AI backend isn't reachable). */
export function knowledgeReply(question: string): string {
  const id = matchTopic(question);
  return id ? i18n.t(`ask.answers.${id}`) : i18n.t("ask.answers.fallback");
}
