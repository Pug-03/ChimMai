/** Common Thai/Malaysian durian varieties the user can pick before analysing.
 *  Display names and ripening tips live in i18n `variety.<id>.*`; the English
 *  name is what the AI prompt receives. */
export const VARIETIES = [
  { id: "monthong", en: "Mon Thong" },
  { id: "chanee", en: "Chanee" },
  { id: "kanyao", en: "Kan Yao" },
  { id: "puangmanee", en: "Puang Manee" },
  { id: "kradum", en: "Kradum Thong" },
  { id: "musangking", en: "Musang King" },
] as const;

export type VarietyId = (typeof VARIETIES)[number]["id"];

export function isVariety(v: unknown): v is VarietyId {
  return VARIETIES.some((x) => x.id === v);
}

/** English variety name for the AI prompt, or null when unknown. */
export function varietyPromptName(id: string | null | undefined): string | null {
  return VARIETIES.find((v) => v.id === id)?.en ?? null;
}
