# DurianSense — Durian Analysis Web App

Mobile-first web app that helps durian middlemen/traders (and consumers) analyze
durian ripeness from 3 photos + a knock-sound recording. Thai-first UI designed
for older, non-tech-savvy users: big buttons, large fonts, minimal steps, and a
cute durian mascot throughout.

> **Demo build:** AI analysis, email verification, and payment are all
> **mocked** — the full UX is clickable end-to-end with realistic fake responses.

## Run

```bash
npm install
npm run dev      # → http://localhost:5173 (open in mobile view)
```

Production build: `npm run build`, then `npm run preview`.

## Demo walkthrough

1. **Landing** — pick a role: Middleman/Trader or Consumer.
2. **Registration**
   - *Middleman:* name, shop name, email → email verification (**any 6-digit
     code works, demo code `123456`**) → shop photo upload, optional location /
     commercial reg. no. → package selection (Free Trial 5 durians / 1 month
     299 THB / 2 months 499 THB ⭐ promo) → mock payment (pick bank → bank-app
     or credit-card flow; any card number passes).
   - *Consumer:* nickname + email + verification code. Free, 10 scans/week.
3. **Analysis (home)** — photograph the **stem**, **body**, and **bottom**
   (camera or gallery; guide diagrams show each part), record the **knock
   sound** (mic with playback, or upload an audio file), then submit for a mock
   AI analysis with ripeness %, knock-sound interpretation, and usage advice.
   Ask follow-up questions in the chat (try "ขายราคาเท่าไหร่ดี?" or
   "เก็บได้กี่วัน?").
4. **History** — every analysis (photos, audio, result, chat) is saved to
   localStorage and can be reopened.
5. **Profile** — usage stats and quota bars. Trial users are limited to
   5 durians total; free consumers to 10/week (resets Monday); paid plans are
   unlimited. Limits are enforced on the analysis screen.

## Tech

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (custom durian palette: husk yellows, leaf greens, bark browns)
- lucide-react icon components throughout (no emoji); hand-drawn SVG durian mascot
- React Router (hash router, so it also works from `file://` / static hosting)
- localStorage persistence (photos stored as downscaled JPEG thumbnails;
  oldest media is evicted automatically if the ~5 MB quota fills up)
- No backend required

## Smoke test

`scripts/smoke.cjs` drives both registration flows end-to-end (forms, email
verify, payment, photo/audio upload, AI chat, history, quotas) in headless
Edge and saves screenshots to `smoke-shots/`:

```bash
npm run dev          # in one terminal
node scripts/smoke.cjs
```
