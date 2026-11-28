/**
 * AI layer. When a Supabase backend is configured (and the Edge Functions are
 * deployed with an ANTHROPIC_API_KEY secret), these call Claude through the
 * `analyze-durian` / `durian-chat` functions. Otherwise — and on any error —
 * they fall back to the local mock so the demo always works offline.
 */
import { supabase } from "./supabase";
import { analyzeDurian as mockAnalyze, followUpReply } from "./mockAi";
import type { AnalysisResult, ChatMessage } from "./types";
import type { KnockFeatures } from "./audioFeatures";
import { varietyPromptName } from "./varieties";
import { knowledgeReply } from "./knowledge";
import i18n from "../i18n";

export interface DurianPhotos {
  stem: string;
  body: string;
  bottom: string;
}

/** Feature 1 + 2: real-durian detection and ripeness from photos + knock. */
export async function analyzeDurian(
  photos: DurianPhotos,
  knock: KnockFeatures | null,
  variety: string | null = null,
): Promise<AnalysisResult> {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke("analyze-durian", {
        body: { photos, knock, variety: varietyPromptName(variety), lang: i18n.language },
      });
      if (!error && data && typeof data.isRealDurian === "boolean") {
        return data as AnalysisResult;
      }
      if (error) console.warn("analyze-durian failed, using mock:", error.message);
    } catch (e) {
      console.warn("analyze-durian unreachable, using mock:", e);
    }
  }
  return mockAnalyze();
}

/** Feature 3: chat answers about the analyzed durian. */
export async function durianChat(
  question: string,
  result: AnalysisResult,
  history: ChatMessage[],
): Promise<string> {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke("durian-chat", {
        body: { question, context: result, history, lang: i18n.language },
      });
      if (!error && data?.reply) return data.reply as string;
      if (error) console.warn("durian-chat failed, using mock:", error.message);
    } catch (e) {
      console.warn("durian-chat unreachable, using mock:", e);
    }
  }
  return followUpReply(question, result);
}

/** "Ask AI" tab: general durian knowledge, not tied to one analysed fruit. */
export async function askDurianExpert(question: string, history: ChatMessage[]): Promise<string> {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke("durian-chat", {
        body: { mode: "knowledge", question, history, lang: i18n.language },
      });
      if (!error && data?.reply) return data.reply as string;
      if (error) console.warn("durian-chat (knowledge) failed, using offline answers:", error.message);
    } catch (e) {
      console.warn("durian-chat unreachable, using offline answers:", e);
    }
  }
  // Small pause so the offline answer doesn't feel like a glitch.
  await new Promise((r) => setTimeout(r, 600));
  return knowledgeReply(question);
}
