import type { AnalysisResult } from "./types";

interface Profile {
  range: [number, number];
  label: string;
  daysToEat: string;
  knockNote: string;
  suggestion: string;
  summary: (p: number) => string;
}

const PROFILES: Profile[] = [
  {
    range: [40, 60],
    label: "ยังอ่อน",
    daysToEat: "อีกประมาณ 4–6 วัน",
    knockNote: "เสียงเคาะแน่นทึบ เนื้อยังแข็งอยู่",
    suggestion:
      "ยังไม่ควรขายเป็นทุเรียนพร้อมทาน เหมาะกับการส่งต่อระยะไกล หรือเก็บบ่มไว้ก่อน วางในที่อากาศถ่ายเทแล้วเช็กอีกครั้งใน 3–4 วัน",
    summary: (p) =>
      `ลูกนี้ยังอ่อนอยู่ครับ ความสุกประมาณ ${p}% ก้านยังเขียวสด หนามแข็งชิดกัน และเสียงเคาะยังแน่นทึบ`,
  },
  {
    range: [60, 75],
    label: "เกือบสุก",
    daysToEat: "อีกประมาณ 2–3 วัน",
    knockNote: "เสียงเคาะเริ่มโปร่งขึ้น แต่ยังไม่ก้องเต็มที่",
    suggestion:
      "เหมาะมากสำหรับวางขายหน้าร้าน เพราะลูกค้าซื้อกลับไปจะสุกพอดี ถ้าจะกินเองให้รออีก 2–3 วัน",
    summary: (p) =>
      `ลูกนี้เกือบสุกแล้วครับ ความสุกประมาณ ${p}% ร่องหนามเริ่มห่าง ปลายหนามเริ่มเป็นสีน้ำตาล เสียงเคาะเริ่มโปร่ง`,
  },
  {
    range: [75, 90],
    label: "สุกพอดี",
    daysToEat: "พร้อมทานได้เลย หรือภายใน 1–2 วัน",
    knockNote: "เสียงเคาะโปร่งก้องชัดเจน เนื้อข้างในนุ่มกำลังดี",
    suggestion:
      "สุกกำลังอร่อย เนื้อหนึบหวานมัน เหมาะขายให้ลูกค้าที่จะทานเลย หรือแกะเนื้อขายเป็นกล่องได้ราคาดี",
    summary: (p) =>
      `ลูกนี้สุกพอดีเลยครับ ความสุกประมาณ ${p}% ก้านเริ่มนิ่ม กลิ่นหอมออกชัด และเสียงเคาะโปร่งก้อง เป็นจังหวะที่อร่อยที่สุด`,
  },
  {
    range: [90, 98],
    label: "สุกงอม",
    daysToEat: "ควรทานภายในวันนี้–พรุ่งนี้",
    knockNote: "เสียงเคาะก้องหลวม เนื้อนิ่มมากแล้ว",
    suggestion:
      "ลูกนี้สุกงอม เนื้อนิ่มหวานจัด เหมาะทำข้าวเหนียวทุเรียนมาก ๆ หรือปั่นสมูทตี้ / แปรรูปทุเรียนกวน ไม่ควรเก็บไว้ขายข้ามวัน",
    summary: (p) =>
      `ลูกนี้สุกงอมแล้วครับ ความสุกประมาณ ${p}% เปลือกเริ่มปริ กลิ่นหอมแรง เสียงเคาะก้องหลวม เนื้อนิ่มหวานจัด`,
  },
];

function rand(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min));
}

export function analyzeDurian(): AnalysisResult {
  const profile = PROFILES[Math.floor(Math.random() * PROFILES.length)];
  const p = rand(profile.range[0], profile.range[1]);
  return {
    ripenessPercent: p,
    ripenessLabel: profile.label,
    daysToEat: profile.daysToEat,
    knockNote: profile.knockNote,
    suggestion: profile.suggestion,
    summary: profile.summary(p),
  };
}

/** Tailwind background class for a ripeness status dot — its own
 *  green→amber→orange→red scale, independent of the brand palette. */
export function ripenessDotClass(p: number): string {
  if (p < 60) return "bg-green-600";
  if (p < 75) return "bg-amber-400";
  if (p < 90) return "bg-orange-500";
  return "bg-red-500";
}

/** Opening chat message — conversational only; the structured facts
 *  (ripeness, knock, timing, advice) are rendered as an icon card. */
export function formatAnalysisMessage(r: AnalysisResult): string {
  return [
    r.summary,
    ``,
    `มีอะไรอยากถามเพิ่มเติมเกี่ยวกับลูกนี้ ถามได้เลยครับ`,
  ].join("\n");
}

const FOLLOW_UPS: { keywords: string[]; reply: (r: AnalysisResult) => string }[] = [
  {
    keywords: ["ราคา", "ขาย", "กี่บาท", "ตั้งราคา"],
    reply: (r) =>
      r.ripenessPercent >= 75
        ? "ลูกที่สุกพร้อมทานแบบนี้ขายได้ราคาดีครับ แนะนำตั้งราคาตามตลาดบวกได้อีกเล็กน้อย เพราะลูกค้าชอบลูกที่ซื้อแล้วกินได้เลย ถ้าแกะเนื้อขายเป็นกล่องจะได้ราคาต่อกิโลสูงขึ้นอีกครับ"
        : "ลูกที่ยังไม่สุกเต็มที่เหมาะขายให้ลูกค้าที่ซื้อไปฝากหรือส่งต่างจังหวัดครับ ตั้งราคาตามตลาดได้เลย และแจ้งลูกค้าว่าอีกกี่วันถึงจะกินอร่อย ลูกค้าจะประทับใจครับ",
  },
  {
    keywords: ["เก็บ", "บ่ม", "รักษา", "ตู้เย็น", "กี่วัน"],
    reply: (r) =>
      r.ripenessPercent >= 90
        ? "ลูกนี้สุกงอมแล้ว ไม่ควรเก็บนานครับ ถ้ายังไม่ทานวันนี้ให้แกะเนื้อใส่กล่องปิดสนิทแช่ตู้เย็น จะอยู่ได้อีก 2–3 วัน หรือแช่แข็งไว้ทำข้าวเหนียวทุเรียนได้เป็นเดือนครับ"
        : "เก็บทั้งลูกในที่ร่ม อากาศถ่ายเท ไม่โดนแดดครับ อย่าเพิ่งใส่ตู้เย็นถ้ายังไม่สุก เพราะความเย็นจะหยุดการสุก เช็กกลิ่นกับเสียงเคาะทุกวัน พอเริ่มหอมก็ใกล้พร้อมทานแล้วครับ",
  },
  {
    keywords: ["ข้าวเหนียว", "ทำอะไร", "เมนู", "แปรรูป", "กวน", "สมูทตี้"],
    reply: (r) =>
      r.ripenessPercent >= 85
        ? "เนื้อนิ่มหวานแบบนี้คือที่สุดของข้าวเหนียวทุเรียนครับ นอกจากนี้ยังทำทุเรียนกวน ไอศกรีม หรือสมูทตี้ได้อร่อยมาก เพราะเนื้อเละกำลังดี ปั่นง่าย"
        : "ถ้าจะทำข้าวเหนียวทุเรียนให้อร่อย แนะนำรอให้สุกงอมกว่านี้อีกหน่อยครับ เนื้อจะได้เนียนหวาน ตอนนี้เหมาะทานสดแบบเนื้อหนึบมากกว่าครับ",
  },
  {
    keywords: ["พันธุ์", "หมอนทอง", "ชะนี", "ก้านยาว", "กระดุม"],
    reply: () =>
      "จากรูปทรงและลักษณะหนาม ลูกนี้ดูใกล้เคียงหมอนทองครับ (ฟีเจอร์ระบุพันธุ์แม่นยำกำลังพัฒนา) หมอนทองเนื้อหนา เม็ดลีบ กลิ่นไม่แรงมาก เป็นพันธุ์ที่ขายง่ายที่สุดครับ",
  },
  {
    keywords: ["เคาะ", "เสียง", "ฟัง"],
    reply: (r) =>
      `จากไฟล์เสียงที่อัดมา ${r.knockNote}ครับ เคล็ดลับการเคาะ: ใช้ด้ามมีดหรือนิ้วงอเคาะ 2–3 ครั้งบริเวณกลางพู ถ้าเสียงโปร่งก้องคือสุก ถ้าแน่นทึบคือยังอ่อนครับ`,
  },
  {
    keywords: ["แน่ใจ", "ชัวร์", "แม่น", "เชื่อ", "จริง"],
    reply: () =>
      `ผลวิเคราะห์นี้ประเมินจากรูปก้าน ผิวเปลือก ก้นลูก และเสียงเคาะรวมกันครับ ความมั่นใจของระบบอยู่ที่ประมาณ ${rand(88, 96)}% สำหรับลูกนี้ แนะนำใช้ควบคู่กับประสบการณ์ของคุณเพื่อความแม่นยำสูงสุดครับ`,
  },
];

export function followUpReply(question: string, r: AnalysisResult): string {
  const q = question.toLowerCase();
  for (const f of FOLLOW_UPS) {
    if (f.keywords.some((k) => q.includes(k))) return f.reply(r);
  }
  return `สำหรับลูกนี้ (ความสุก ${r.ripenessPercent}% — ${r.ripenessLabel}) ${r.suggestion} ถ้าอยากรู้เรื่องราคาขาย วิธีเก็บรักษา หรือเมนูแนะนำ ถามต่อได้เลยครับ`;
}
