# DurianSense AI — Supabase Edge Functions

These functions run **server-side** so the Anthropic API key is never shipped to
the browser. The frontend (`src/lib/ai.ts`) calls them when Supabase is
configured, and falls back to the local mock AI (`src/lib/mockAi.ts`) otherwise —
so the app always works, with or without a backend.

| Function | Feature | Model |
|---|---|---|
| `analyze-durian` | (1) Is it a real durian? (2) Ripeness from 3 photos + knock-sound features | `claude-opus-4-8` (vision) |
| `durian-chat` | (3) Answers the user's durian questions, grounded in the analysis | `claude-opus-4-8` |

> Feature 2 note: Claude can't ingest raw audio, so the browser extracts knock
> acoustic features (`src/lib/audioFeatures.ts`) and sends those numbers; the
> model interprets them alongside the photos.

## One-time setup

```bash
# 1. Link your project
supabase link --project-ref YOUR-PROJECT-REF

# 2. Store the Anthropic key as a function secret (server-side only)
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

# 3. Deploy both functions
supabase functions deploy analyze-durian
supabase functions deploy durian-chat
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` so the frontend
can invoke the functions. That's it — real AI activates automatically.

## Local testing

```bash
supabase functions serve --env-file ./supabase/.env.local   # ANTHROPIC_API_KEY=...
```
