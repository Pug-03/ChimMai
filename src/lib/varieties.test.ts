import { describe, expect, it } from "vitest";
import th from "../i18n/locales/th";
import en from "../i18n/locales/en";
import zh from "../i18n/locales/zh";
import { VARIETIES, isVariety, varietyPromptName } from "./varieties";

describe("varieties", () => {
  it("maps ids to English prompt names", () => {
    expect(varietyPromptName("monthong")).toBe("Mon Thong");
    expect(varietyPromptName("nope")).toBeNull();
    expect(varietyPromptName(null)).toBeNull();
  });
  it("guards unknown ids", () => {
    expect(isVariety("chanee")).toBe(true);
    expect(isVariety("durian")).toBe(false);
  });
  it("has a name and tip in every language", () => {
    for (const locale of [th, en, zh]) {
      for (const v of VARIETIES) {
        const entry = (locale.variety as unknown as Record<string, { name: string; tip: string }>)[v.id];
        expect(entry?.name, v.id).toBeTruthy();
        expect(entry?.tip, v.id).toBeTruthy();
      }
    }
  });
});
