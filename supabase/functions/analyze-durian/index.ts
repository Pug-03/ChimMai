// Edge Function: analyze-durian
//
// Features 1 & 2 — uses Claude (claude-opus-4-8) vision to (1) decide whether
// the photos show a real durian, and (2) grade ripeness from the three photos
// plus the browser-extracted knock-sound features. Returns a structured
// AnalysisResult the app renders directly.
//
// Secrets (set with `supabase secrets set ANTHROPIC_API_KEY=...`):
//   ANTHROPIC_API_KEY — your Anthropic API key (never exposed to the browser).
import Anthropic from "npm:@anthropic-ai/sdk@^0.104.0";
import { corsHeaders, json } from "../_shared/cors.ts";

interface KnockFeatures {
  durationSec: number;
  knockCount: number;
  rms: number;
  brightnessHz: number;
  decay: "fast" | "medium" | "slow";
}

const LANG_NAME: Record<string, string> = {
  th: "Thai",
  en: "English",
  zh: "Simplified Chinese",
};

/** Split a `data:image/jpeg;base64,...` URL into Anthropic image-source parts. */
function toImageSource(dataUrl: string) {
  const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/.exec(dataUrl);
  if (!m) return null;
  return { type: "base64" as const, media_type: m[1], data: m[2] };
}

const RESULT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    isRealDurian: { type: "boolean" },
    realConfidence: { type: "integer" },
    ripenessPercent: { type: "integer" },
    ripenessLabel: { type: "string" },
    daysToEat: { type: "string" },
    eatInDays: { type: "integer" },
    knockNote: { type: "string" },
    suggestion: { type: "string" },
    summary: { type: "string" },
  },
  required: [
    "isRealDurian",
    "realConfidence",
    "ripenessPercent",
    "ripenessLabel",
    "daysToEat",
    "eatInDays",
    "knockNote",
    "suggestion",
    "summary",
  ],
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "ANTHROPIC_API_KEY not set" }, 500);

  let body: {
    photos?: { stem?: string; body?: string; bottom?: string };
    knock?: KnockFeatures | null;
    variety?: string | null;
    lang?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }

  const lang = LANG_NAME[body.lang ?? "th"] ?? "Thai";
  const photos = body.photos ?? {};
  const images = [
    { label: "Stem / top", url: photos.stem },
    { label: "Whole fruit / body", url: photos.body },
    { label: "Blossom end / bottom", url: photos.bottom },
  ];

  const imageBlocks: Anthropic.ContentBlockParam[] = [];
  for (const im of images) {
    if (!im.url) continue;
    const source = toImageSource(im.url);
    if (!source) continue;
    imageBlocks.push({ type: "text", text: `Photo — ${im.label}:` });
    imageBlocks.push({ type: "image", source });
  }
  if (imageBlocks.length === 0) return json({ error: "no valid photos" }, 400);

  const knock = body.knock
    ? `Knock-sound features (recorded tap on the fruit): ${body.knock.knockCount} tap(s), ` +
      `${body.knock.durationSec}s, loudness(RMS) ${body.knock.rms}, ` +
      `brightness ~${body.knock.brightnessHz} Hz, decay: ${body.knock.decay}. ` +
      `Interpret acoustically: a lower-pitched, fast-decaying, hollow thunk suggests a riper fruit; ` +
      `a high-pitched, slow-ringing tap suggests a denser, less ripe fruit.`
    : "No knock recording was provided; judge ripeness from the photos alone.";

  const system =
    "You are an expert durian grader. First decide whether the photos truly show a real durian fruit " +
    "(isRealDurian + realConfidence 0–100). If they do not, set isRealDurian=false, realConfidence high, " +
    "ripenessPercent=0, and explain briefly in 'summary' that it is not a durian. " +
    "If it is a durian, grade ripeness 0–100 from visual cues (husk colour, spine spacing, stem freshness, " +
    "cracking at the blossom end) combined with the knock-sound features. " +
    "Set eatInDays to the whole number of days from today until it is best to eat (0 if ready now). " +
    `Write ALL human-readable text fields (ripenessLabel, daysToEat, knockNote, suggestion, summary) in ${lang}, ` +
    "warm and friendly for older fruit sellers and shoppers. Keep each field to one short sentence. " +
    "Respond ONLY with the JSON object matching the schema.";

  try {
    const client = new Anthropic({ apiKey });
    const resp = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      output_config: { effort: "low", format: { type: "json_schema", schema: RESULT_SCHEMA } },
      system,
      messages: [
        {
          role: "user",
          content: [
            ...imageBlocks,
            { type: "text", text: knock },
            ...(body.variety
              ? [{
                  type: "text" as const,
                  text: `The user says this is a ${String(body.variety).slice(0, 40)} durian; ` +
                    "use that variety's typical ripening signs.",
                }]
              : []),
            { type: "text", text: "Analyze this durian and return the JSON result." },
          ],
        },
      ],
    });

    const text = resp.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return json({ error: "no result" }, 502);
    const result = JSON.parse(text.text);
    return json(result);
  } catch (e) {
    return json({ error: `analysis failed: ${e instanceof Error ? e.message : e}` }, 502);
  }
});
