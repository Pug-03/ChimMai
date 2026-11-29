# ChimMai — Durian Analysis Web App

Mobile-first web app that helps durian middlemen/traders (and consumers) analyze
durian ripeness from 3 photos + a knock-sound recording. Thai-first, trilingual
UI (ไทย / English / 中文) designed for older, non-tech-savvy users: big buttons,
large fonts, minimal steps, and a cute durian mascot throughout.

> **Demo build:** AI analysis, phone/email verification, and payment are all
> **mocked** — the full UX is clickable end-to-end with realistic fake responses.
> No backend or API keys are required to run it.

## Run

```bash
npm install
npm run dev      # → http://localhost:5173 (open in mobile view)
```

Production build: `npm run build`, then `npm run preview`.

**Live demo:** https://pug-03.github.io/ChimMai/ (deployed by `.github/workflows/deploy.yml`
on every push to `main`).

## Features

The bottom tab bar has five tabs: **Ask AI · History · Analyze (centre) · Shops · Profile**.
The open tab rises into a gold bubble and shows its name.

| Feature | Where | What it does |
|---|---|---|
| Ripeness check | Analyze | 4-step wizard: variety → 3 photos (with dark/bright/blurry warnings) → knock sound → review & send. Works offline: captures queue and send when back online. |
| Result | after a check | Verdict first (ripeness ring, label, when to eat, variety), reminder to the phone calendar, "how was it after cutting?" feedback, shareable certificate, folded details, Ask-AI tab with one-tap questions. |
| Ask AI | Ask AI tab | Durian knowledge chat with topic cards per role, voice input (Web Speech API) and an offline knowledge base when the backend isn't configured. |
| Shop map | Shops tab | Leaflet + OpenStreetMap (Google Maps when `VITE_GOOGLE_MAPS_API_KEY` is set). Swipe-up sheet of nearby shops with call / directions, pin clusters, "near me". Merchants pin their shop from Profile. |
| Lots | Analyze / History | Merchants file checks under a lot; History groups by day and summarises each lot. |
| Profile | Profile tab | Plan and quota, monthly summary, AI accuracy from cut-open feedback, top-up / upgrade (with price difference) / cancel, language menu. |

Design for older users: 16px body text (14px only on very short phones), 44–48px
touch targets, WCAG AA contrast, one toast at a time, in-app confirmation sheets, and
every main screen fits a 375×667 phone without scrolling. The screenshots in the
walkthrough below are from an earlier version.

---

## Demo walkthrough (with screenshots)

Screenshots below are captured automatically by `scripts/demo.cjs` (see
[Automated walkthrough](#automated-walkthrough--smoke-test)) and live in
[`docs/screenshots/`](docs/screenshots).

### A. Consumer journey (ลูกค้าทั่วไป)

| # | Step | Screenshot |
|---|------|-----------|
| 1 | **Landing** — pick a role: Middleman or Consumer; switch language bottom-right. | <img src="docs/screenshots/01-landing.png" width="240"> |
| 2 | **Register** — nickname + phone only. Free tier = 4 durians/week. | <img src="docs/screenshots/02-consumer-register.png" width="240"> |
| 3 | **Phone OTP** — 6-digit code (demo code `123456`). | <img src="docs/screenshots/03-phone-verify.png" width="240"> |
| 4 | **Analyze home** — readiness bar tracks 4 inputs: 3 photos + 1 knock sound. | <img src="docs/screenshots/04-analyze-home.png" width="240"> |
| 5 | **Ready** — all photos + audio in; "Send to AI" enables. | <img src="docs/screenshots/05-analyze-ready.png" width="240"> |
| 6 | **AI result** — real-durian confidence, ripeness %, knock note, shelf life, advice. | <img src="docs/screenshots/06-ai-result.png" width="240"> |
| 7 | **Follow-up chat** — ask the AI questions with quick-reply chips. | <img src="docs/screenshots/07-ai-followup.png" width="240"> |
| 8 | **History** — every analysis saved (thumbnail, ripeness %, timestamp). | <img src="docs/screenshots/08-history.png" width="240"> |
| 9 | **Profile** — plan, weekly usage (1/4), top-up button. | <img src="docs/screenshots/09-profile.png" width="240"> |
| 10–12 | **Top-up** — +5 lifetime analyses for 39฿: email → bank → card → success. | <img src="docs/screenshots/12-topup-success.png" width="240"> |

### B. Middleman / shop journey (พ่อค้าแม่ค้าคนกลาง)

| # | Step | Screenshot |
|---|------|-----------|
| 13 | **Shop registration** — 4-step wizard: name, shop name, phone, shop photo (+ optional address / business reg). | <img src="docs/screenshots/13-middleman-register.png" width="240"> |
| 14 | **Packages** — Free trial (5), small shop 299฿, large shop 359฿, 2-month promos (499฿/559฿). | <img src="docs/screenshots/14-packages.png" width="240"> |
| 15–16 | **Payment** — email → bank → card (any number passes in demo). | <img src="docs/screenshots/16-payment-card.png" width="240"> |
| 17 | **Success** — plan activated. | <img src="docs/screenshots/17-payment-success.png" width="240"> |
| 18 | **Shop profile** — paid plan = unlimited scans (no weekly quota chip). | <img src="docs/screenshots/18-middleman-profile.png" width="240"> |

---

## โฟลว์ชาร์ตการทำงาน (Flowcharts)

### 1) User flow — เส้นทางการใช้งาน

```mermaid
flowchart TD
    Start([เปิดแอป]) --> Landing[Landing<br/>เลือกบทบาท + ภาษา]
    Landing --> Role{เลือกบทบาท?}

    Role -->|ลูกค้าทั่วไป| CReg[สมัคร: ชื่อเล่น + เบอร์โทร]
    Role -->|พ่อค้าคนกลาง| MReg[สมัครร้าน:<br/>ชื่อ / ร้าน / เบอร์ / รูปร้าน]

    CReg --> OTP[ยืนยัน OTP 6 หลัก<br/>demo 123456]
    MReg --> OTP
    OTP --> PlanPick{แผนการใช้งาน?}

    PlanPick -->|consumer ฟรี 4/สัปดาห์| Analyze
    PlanPick -->|พ่อค้า| Pkg[เลือกแพ็กเกจ<br/>ทดลอง / 299 / 359 / 499 / 559฿]
    Pkg --> Pay[ชำระเงิน mock<br/>ธนาคาร → บัตร]
    Pay --> Analyze

    Analyze[หน้าวิเคราะห์<br/>ถ่าย 3 รูป + อัดเสียงเคาะ] --> Ready{ครบ 4/4<br/>และมีโควต้า?}
    Ready -->|ยังไม่ครบ / โควต้าหมด| Analyze
    Ready -->|พร้อม| AI[ส่งให้ AI วิเคราะห์]
    AI --> Result[ผลวิเคราะห์<br/>ความสุก % + แชตถาม AI]
    Result --> Save[(บันทึกลง localStorage)]
    Save --> History[ดูประวัติย้อนหลัง]
    Save --> Profile[โปรไฟล์ + โควต้า]
    Profile -->|consumer โควต้าหมด| Topup[เติม +5 ลูก / 39฿]
    Topup --> Analyze
    Profile -->|logout| Landing
```

### 2) Data / architecture flow — การไหลและการเก็บข้อมูล

```mermaid
flowchart LR
    subgraph Browser[เบราว์เซอร์เครื่องผู้ใช้]
        direction TB
        UI[React UI<br/>pages + components]
        Ctx[AppContext useApp<br/>in-memory state:<br/>user / history / quota]
        ST[lib/storage.ts]
        AIL[lib/ai.ts]
        Mock[lib/mockAi.ts]
        LS[(localStorage ~5MB<br/>duriansense.user<br/>duriansense.history<br/>duriansense.accounts<br/>duriansense.lang)]
    end
    SB[Supabase Edge Functions<br/>analyze-durian / durian-chat<br/>+ ANTHROPIC_API_KEY]

    UI <-->|read / dispatch| Ctx
    Ctx <-->|save* / load*| ST
    ST <-->|getItem / setItem| LS
    UI -->|ภาพ→thumbnail, เสียง→dataURL| Ctx
    UI -->|analyze / chat| AIL
    AIL -->|ค่าเริ่มต้น / ออฟไลน์| Mock
    AIL -.->|ถ้าตั้งค่า .env| SB
    SB -.->|error → fallback| Mock
```

> **อ่านโฟลว์ชาร์ตคู่กับโค้ด:** `src/context/AppContext.tsx` (state ↔ storage),
> `src/lib/storage.ts` (กลไก localStorage + ย่อรูป + กันพื้นที่เต็ม),
> `src/lib/ai.ts` (mock ↔ Supabase fallback).

---

## หลักการทำงาน & การเก็บข้อมูล (How it works / data storage)

### ภาพรวม

แอปนี้เป็น **single-page app ฝั่ง client ล้วน ๆ** (React + Vite) — ไม่มี backend
ในโหมด demo ข้อมูลทั้งหมดถูกเก็บไว้ใน **`localStorage` ของเบราว์เซอร์เครื่องผู้ใช้เอง**
รูปภาพถูกย่อเป็น thumbnail แล้วเก็บเป็น **data URL (base64)** เสียง knock ก็เก็บเป็น
data URL เช่นกัน ทุกอย่างจึงอยู่ในเครื่อง ไม่ถูกส่งออกไปไหน

```
┌──────────────┐   useApp() context   ┌──────────────┐   localStorage helpers   ┌─────────────────┐
│  React UI    │ ───────────────────▶ │  AppContext   │ ──────────────────────▶ │  localStorage    │
│ (pages/      │  user, history,      │ (in-memory    │  saveUser/saveHistory   │  (browser, ~5MB) │
│  components) │  addRecord, quota    │  state)       │  loadUser/loadHistory   │                  │
└──────────────┘ ◀─────────────────── └──────────────┘ ◀────────────────────── └─────────────────┘
        │                                                                              ▲
        │ photos (File) ─▶ fileToThumbnail() ─▶ JPEG data URL (≤480px, q0.72) ─────────┘
        │ knock  (Blob) ─▶ blobToDataUrl()   ─▶ audio data URL ─────────────────────────┘
        │
        └─ analyzeDurian() / durianChat()  →  Supabase Edge Function (if configured)
                                            →  local mock (default, offline)
```

### เก็บข้อมูลไว้ที่ไหน — `localStorage` keys

ทุกคีย์ขึ้นต้นด้วย `duriansense.` (ดู `src/lib/storage.ts` และ `src/i18n/index.ts`):

| Key | เก็บอะไร | เขียน/อ่านที่ไหน |
|-----|---------|------------------|
| `duriansense.user` | ผู้ใช้ที่ล็อกอินอยู่ (session ปัจจุบัน) เป็น JSON ของ `User` | `saveUser()` / `loadUser()` |
| `duriansense.history` | ประวัติการวิเคราะห์ทั้งหมด เป็น array ของ `AnalysisRecord` (มีรูป thumbnail, เสียง, ผล AI, แชต) | `saveHistory()` / `loadHistory()` |
| `duriansense.accounts` | ทะเบียนบัญชีที่เคยสมัคร (key ด้วยเลขโทรศัพท์) เพื่อให้ผู้ใช้เก่าล็อกอินกลับได้หลัง logout | `saveAccount()` / `loadAccounts()` / `findAccountByPhone()` |
| `duriansense.lang` | ภาษาที่เลือก (`th`/`en`/`zh`) | `src/i18n/index.ts` |

### เก็บข้อมูลอย่างไร — กลไกสำคัญ

1. **รูปภาพ → thumbnail เล็ก ๆ** (`fileToThumbnail`)
   ภาพที่ถ่าย/อัปโหลดจะถูก draw ลง `<canvas>` ย่อด้านยาวสุดเหลือ ≤ 480px แล้ว export
   เป็น **JPEG คุณภาพ 0.72** กลายเป็น data URL — เพื่อให้ประวัติหลายรายการพอดีกับโควต้า
   ~5MB ของ localStorage

2. **เสียง knock → data URL** (`blobToDataUrl`)
   เสียงจาก mic หรือไฟล์ที่อัปโหลด ถูกอ่านเป็น base64 data URL เก็บคู่กับ record

3. **กันพื้นที่เต็ม (auto-eviction)** (`saveHistory`)
   ถ้า `localStorage.setItem` โยน quota error จะ **ทิ้ง media (รูป+เสียง) ของ record
   เก่าสุดทีละอัน** จนกว่าจะเขียนสำเร็จ — record ใหม่ ๆ จึงไม่หายแม้พื้นที่เต็ม

4. **State ในหน่วยความจำ ↔ localStorage** (`src/context/AppContext.tsx`)
   `AppProvider` โหลด user + history จาก localStorage ตอน mount (lazy `useState`
   initializer) ทุกครั้งที่ `addRecord` / `setUser` / `logout` จะอัปเดต React state
   **และ** เขียนกลับ localStorage ทันที — UI กับ storage ตรงกันเสมอ

5. **โควต้า (คำนวณสด ไม่ได้เก็บ)** (`quota` ใน AppContext)
   - **Trial** (พ่อค้าทดลอง): จำกัด `TRIAL_LIMIT = 5` ลูกตลอดอายุ
   - **Consumer** (ฟรี): `FREE_WEEKLY_LIMIT = 4` ลูก/สัปดาห์ รีเซ็ตทุกวันจันทร์
     (`scansThisWeek` นับจาก `createdAt`) + โควต้าเติมเงิน (`bonusQuota − bonusUsed`)
   - **Paid plans**: ไม่จำกัด (`remaining = null`)
   - การเติมเงิน +5 ลูก (39฿) จะเพิ่ม `bonusQuota`; ทุกการสแกนที่เกินโควต้าฟรีจะหัก
     `bonusUsed` เพิ่มทีละ 1

### Data model (`src/lib/types.ts`)

```ts
User           // role, firstName, phone, plan, bonusQuota/bonusUsed, shopPhoto(dataURL)…
AnalysisRecord // id, createdAt, photos{stem,body,bottom}(dataURL), audio(dataURL), result, chat[]
AnalysisResult // isRealDurian, realConfidence, ripenessPercent, ripenessLabel, daysToEat, knockNote…
ChatMessage    // from('ai'|'user'), text, time
```

### AI layer — mock ↔ Supabase (`src/lib/ai.ts`)

- **ค่าเริ่มต้น (ไม่มีคีย์):** `analyzeDurian()` / `durianChat()` ใช้ **mock ในเครื่อง**
  (`src/lib/mockAi.ts`) — สุ่มผลแบบสมจริง, mock ถือว่าเป็นทุเรียนจริงเสมอ
- **ถ้าตั้งค่า Supabase** (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` ใน `.env`):
  จะเรียก Edge Function `analyze-durian` / `durian-chat` (ที่ deploy พร้อม
  `ANTHROPIC_API_KEY`) และ **fallback กลับมาที่ mock อัตโนมัติ** เมื่อ error/ออฟไลน์
  (`src/lib/supabase.ts` สร้าง client เฉพาะเมื่อมี env ครบ มิฉะนั้นเป็น `null`)

> หมายเหตุ: เพราะเก็บใน localStorage ฝั่ง client ข้อมูลจึง **ผูกกับเบราว์เซอร์/เครื่อง
> นั้น ๆ** ไม่ sync ข้ามอุปกรณ์ และล้างได้ด้วยการ logout (เคลียร์ history) หรือเคลียร์
> ข้อมูลเว็บไซต์ของเบราว์เซอร์ การย้ายไป Postgres จริงเป็นงาน Phase 2 (ดู `src/lib/supabase.ts`)

---

## Tech

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (durian palette; `short:` / `tight:` variants for short phones)
- react-i18next — trilingual (th source of truth; en/zh must match keys or `tsc` fails)
- lucide-react icon components throughout (no emoji); PNG durian mascot
- React Router (hash router, so it also works from `file://` / static hosting)
- Leaflet map (OpenStreetMap) with optional Google Maps
- **localStorage** persistence (no backend required); optional Supabase backend (Phase 1 scaffold)

## Tests

```bash
npm test                     # vitest unit tests
npm run test:features        # end-to-end feature checks (Playwright, needs the dev server)
```

On macOS point the e2e scripts at a local Chromium with `SMOKE_BROWSER=/path/to/chrome`.
The offline-shell check also needs `PREVIEW_URL` (a `vite preview` server).

## Automated walkthrough / smoke test

Two Playwright-core scripts drive the app in headless Edge:

- **`scripts/demo.cjs`** → captures the full walkthrough above to `docs/screenshots/`.
- **`scripts/smoke.cjs`** → end-to-end assertions for both flows, screenshots to `smoke-shots/`.

```bash
npm run dev                               # terminal 1 (note the actual port)
SMOKE_URL=http://localhost:5173/ node scripts/demo.cjs    # terminal 2
```

> The scripts use system Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
> with `waitUntil: "domcontentloaded"`. If a dev server is already running, Vite picks the
> next free port — pass it via `SMOKE_URL`.
