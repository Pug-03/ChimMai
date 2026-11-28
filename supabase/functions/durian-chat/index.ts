// Edge Function: durian-chat
//
// Feature 3 — answers the user's durian questions with Claude (claude-opus-4-8),
// grounded in the analysis result for the durian they just scanned.
//
// Secret: ANTHROPIC_API_KEY (set via `supabase secrets set`).
import Anthropic from "npm:@anthropic-ai/sdk@^0.104.0";
import { corsHeaders, json } from "../_shared/cors.ts";

const LANG_NAME: Record<string, string> = {
  th: "Thai",
  en: "English",
  zh: "Simplified Chinese",
};

interface ChatMessage {
  from: "ai" | "user";
  text: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "ANTHROPIC_API_KEY not set" }, 500);

  let body: {
    /** "knowledge" = the Ask-AI tab (general durian questions, no analysis context). */
    mode?: "analysis" | "knowledge";
    question?: string;
    context?: Record<string, unknown>;
    history?: ChatMessage[];
    lang?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const question = (body.question ?? "").trim();
  if (!question) return json({ error: "empty question" }, 400);

  const lang = LANG_NAME[body.lang ?? "th"] ?? "Thai";
  const ctx = body.context ?? {};

  const system =
    body.mode === "knowledge"
      ? "You are DurianSense, a friendly durian expert teaching Thai fruit sellers and shoppers, many of them older and " +
        "not tech-savvy. Answer questions about durians: how to tell ripeness, varieties (Monthong, Chanee, Kanyao, " +
        "Puangmanee, Kradum and others), seasons and growing regions in Thailand, storage, opening a durian safely, " +
        "health and safety (e.g. not eating it with alcohol, portion sizes for people with diabetes), pricing and selling, " +
        "and recipes. Use plain everyday words, short sentences, and a simple numbered list when giving steps. " +
        `Reply in ${lang}, in at most 6 short sentences. For medical questions, give general guidance and suggest asking a doctor. ` +
        "If a question is unrelated to durian, gently steer back."
      : "You are DurianSense, a friendly durian expert helping fruit sellers and shoppers. " +
        "Answer questions about the durian the user just analyzed: ripeness, when to eat it, " +
        "pricing/selling, storage, varieties, and recipes. Ground your answers in this analysis result " +
        `(JSON): ${JSON.stringify(ctx)}. ` +
        `Reply in ${lang}, in 1–3 short, warm sentences. If a question is unrelated to durian, gently steer back.`;

  // Map prior chat turns to Anthropic message roles (ai -> assistant).
  const history = (body.history ?? [])
    .filter((m) => m.text?.trim())
    .slice(-12)
    .map((m) => ({
      role: m.from === "ai" ? ("assistant" as const) : ("user" as const),
      content: m.text,
    }));

  // Ensure the conversation starts with a user turn and ends with the question.
  const messages: Anthropic.MessageParam[] = [];
  for (const m of history) {
    if (messages.length === 0 && m.role !== "user") continue;
    messages.push(m);
  }
  messages.push({ role: "user", content: question });

  try {
    const client = new Anthropic({ apiKey });
    const resp = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: body.mode === "knowledge" ? 1024 : 512,
      output_config: { effort: "low" },
      system,
      messages,
    });
    const text = resp.content.find((b) => b.type === "text");
    const reply = text && text.type === "text" ? text.text.trim() : "";
    if (!reply) return json({ error: "no reply" }, 502);
    return json({ reply });
  } catch (e) {
    return json({ error: `chat failed: ${e instanceof Error ? e.message : e}` }, 502);
  }
});
