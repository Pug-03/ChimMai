import { describe, expect, it } from "vitest";
import { matchTopic, suggestedTopics } from "./knowledge";

describe("matchTopic", () => {
  it("routes Thai, English and Chinese questions to the right topic", () => {
    expect(matchTopic("เลือกทุเรียนสุกยังไง")).toBe("ripe");
    expect(matchTopic("How long can I keep it in the fridge?")).toBe("storage");
    expect(matchTopic("榴莲可以和酒一起吃吗")).toBe("health");
    expect(matchTopic("หมอนทองต่างจากชะนียังไง")).toBe("varieties");
  });

  it("returns null for questions it can't place", () => {
    expect(matchTopic("สวัสดีครับ")).toBeNull();
  });
});

describe("suggestedTopics", () => {
  it("shows selling topics to merchants and eating topics to consumers", () => {
    expect(suggestedTopics("middleman")).toContain("price");
    expect(suggestedTopics("consumer")).toContain("menu");
    expect(suggestedTopics("consumer")).not.toContain("price");
  });
});
