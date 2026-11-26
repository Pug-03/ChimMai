/* End-to-end checks for the post-Phase-2 features, driving the app in headless
 * Chromium via playwright-core. State is seeded straight into localStorage so
 * each check is deterministic (the mock AI picks a random ripeness).
 *
 *   FEATURES_URL=http://localhost:5173/ node scripts/features.cjs
 */
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const URL = process.env.FEATURES_URL || process.env.SMOKE_URL || "http://localhost:5173/";
const BROWSER =
  process.env.SMOKE_BROWSER ||
  (process.platform === "win32"
    ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
    : process.platform === "darwin" &&
        fs.existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
      ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
      : undefined);
const SHOTS = path.join(__dirname, "..", "smoke-shots");
const DAY = 24 * 60 * 60 * 1000;

// 1×1 grey JPEG-ish PNG is enough for thumbnails.
const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function result(over = {}) {
  return {
    isRealDurian: true,
    realConfidence: 95,
    ripenessPercent: 65,
    ripenessLabel: "เกือบสุก",
    daysToEat: "อีกประมาณ 2–3 วัน",
    eatInDays: 3,
    knockNote: "เสียงเคาะเริ่มโปร่ง",
    suggestion: "รออีก 2–3 วัน",
    summary: "ลูกนี้เกือบสุกแล้วครับ",
    ...over,
  };
}

function record(id, { result: r, ...over } = {}) {
  return {
    id,
    createdAt: Date.now(),
    photos: { stem: PIXEL, body: PIXEL, bottom: PIXEL },
    result: result(r),
    chat: [{ from: "ai", text: "ลูกนี้เกือบสุกแล้วครับ", time: Date.now() }],
    ...over,
  };
}

const MIDDLEMAN = {
  role: "middleman",
  firstName: "สมชาย",
  lastName: "ใจดี",
  shopName: "ร้านทดสอบ",
  phone: "0898765432",
  plan: "month1_small",
  createdAt: Date.now(),
};

const CONSUMER = {
  role: "consumer",
  firstName: "ป้าทดสอบ",
  phone: "0812345678",
  plan: "consumer",
  createdAt: Date.now(),
};

/** Short square-wave WAV so the knock step has a file. */
function wav() {
  const rate = 8000;
  const n = rate * 0.3;
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) data.writeInt16LE(Math.sin(i / 8) > 0 ? 8000 : -8000, i * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const errors = [];

async function open(browser, { user, history = [], extra = {} }) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });
  await ctx.addInitScript(
    ([u, h, x]) => {
      if (sessionStorage.getItem("__seeded")) return;
      sessionStorage.setItem("__seeded", "1");
      localStorage.clear();
      localStorage.setItem("duriansense.lang", "th");
      localStorage.setItem("duriansense.user", JSON.stringify(u));
      localStorage.setItem("duriansense.history", JSON.stringify(h));
      for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v);
    },
    [user, history, extra],
  );
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
}

const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });

// ---------------------------------------------------------------------------
// 1. Ready-to-eat reminder
// ---------------------------------------------------------------------------
check("reminder: due banner on home can be dismissed", async (browser) => {
  const due = record("due", {
    createdAt: Date.now() - 3 * DAY,
    reminder: { at: Date.now() - DAY },
  });
  const { ctx, page } = await open(browser, { user: CONSUMER, history: [due] });
  await page.goto(URL + "#/app");
  await page.getByText("ถึงวันกินแล้ว!").waitFor();
  await shot(page, "f1-reminder-due");
  await page.getByRole("button", { name: "ปิด" }).click();
  await page.getByText("ถึงวันกินแล้ว!").waitFor({ state: "detached" });
  await ctx.close();
});

check("reminder: set from result page downloads a calendar event", async (browser) => {
  const { ctx, page } = await open(browser, { user: CONSUMER, history: [record("r1")] });
  await page.goto(URL + "#/app/analysis/r1");
  await page.getByText(/พร้อมกินวันที่/).waitFor();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /เตือนฉันวันนั้น/ }).click(),
  ]);
  const ics = fs.readFileSync(await download.path(), "utf8");
  if (!ics.includes("BEGIN:VEVENT") || !ics.includes("TRIGGER:PT9H")) {
    throw new Error("calendar file looks wrong:\n" + ics);
  }
  await page.getByText("ตั้งเตือนไว้แล้ว").waitFor();
  await shot(page, "f1-reminder-set");
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 2. Real outcome after cutting
// ---------------------------------------------------------------------------
check("outcome: report verdict + flesh photo, accuracy shows on profile", async (browser) => {
  const r = record("r2", { createdAt: Date.now() - 4 * DAY, result: { eatInDays: 2 } });
  const { ctx, page } = await open(browser, { user: CONSUMER, history: [r] });
  await page.goto(URL + "#/app/analysis/r2");
  await page.getByText("ผ่าแล้วเป็นอย่างไรบ้าง?").waitFor();
  await page.getByRole("button", { name: "กำลังดี", exact: true }).click();
  await page.getByText("AI ทายถูก").waitFor();
  await page.locator('input[type="file"]').last().setInputFiles({
    name: "flesh.png",
    mimeType: "image/png",
    buffer: Buffer.from(PIXEL.split(",")[1], "base64"),
  });
  await page.getByText("แนบรูปเนื้อแล้ว").waitFor();
  await shot(page, "f2-outcome");
  await page.goto(URL + "#/app/profile");
  await page.getByText("ทายถูก 1 จาก 1 ลูกที่ผ่าแล้ว").waitFor();
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 3. Photo quality guidance
// ---------------------------------------------------------------------------
const DARK_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAM0lEQVR4nO3NMQEAMAyEwG/G9y+4EsiSjRMAr20uzWk9DhYcIAfIAXKAHCAHyAFygByEfPvCAF7m3Hb6AAAAAElFTkSuQmCC";

check("photo quality: dark upload gets a retake warning", async (browser) => {
  const { ctx, page } = await open(browser, { user: CONSUMER });
  await page.goto(URL + "#/app");
  await page
    .locator('input[accept="image/*"]:not([capture])')
    .first()
    .setInputFiles({ name: "dark.png", mimeType: "image/png", buffer: Buffer.from(DARK_PNG, "base64") });
  await page.getByText("ภาพมืดไป ลองถ่ายในที่สว่างขึ้น").first().waitFor();
  await shot(page, "f3-photo-dark");
  await ctx.close();
});

check("photo quality: live hint shows while the camera is open", async (browser) => {
  const { ctx, page } = await open(browser, { user: CONSUMER });
  await ctx.grantPermissions(["camera"]);
  await page.goto(URL + "#/app");
  await page.getByRole("button", { name: "ถ่ายรูป" }).first().click();
  try {
    await page.getByRole("status").filter({ hasText: /ภาพชัดดี|แสง|ถือให้นิ่ง/ }).waitFor();
  } catch (e) {
    await shot(page, "f3-camera-live-FAILED");
    throw e;
  }
  await shot(page, "f3-camera-live");
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 4. Merchant lots
// ---------------------------------------------------------------------------
check("lots: merchant starts a lot, analysis is filed under it, history summarises", async (browser) => {
  const seeded = [
    record("a1", { lot: "สวนลุงดำ", result: { ripenessPercent: 80 } }),
    record("a2", { lot: "สวนลุงดำ", result: { ripenessPercent: 95 } }),
    record("a3", { lot: "สวนลุงดำ", result: { ripenessPercent: 50 } }),
    record("b1", { result: { ripenessPercent: 70 } }),
  ];
  const { ctx, page } = await open(browser, { user: MIDDLEMAN, history: seeded });
  await page.goto(URL + "#/app");
  await page.getByRole("button", { name: /เริ่มตรวจเป็นล็อต/ }).click();
  await page.getByLabel("ชื่อล็อต").fill("ล็อตเช้า");
  await page.getByRole("button", { name: "เริ่ม", exact: true }).click();
  await page.getByText("ล็อต ล็อตเช้า").waitFor();
  await page.getByText("ตรวจแล้ว 0 ลูก").waitFor();
  await shot(page, "f4-lot-active");

  // Run one analysis through the mock AI.
  const gal = page.locator('input[accept="image/*"]:not([capture])');
  for (const i of [0, 1, 2]) {
    await gal.nth(i).setInputFiles({ name: `d${i}.png`, mimeType: "image/png", buffer: Buffer.from(DARK_PNG, "base64") });
  }
  await page.locator('input[accept="audio/*"]').setInputFiles({ name: "k.wav", mimeType: "audio/wav", buffer: wav() });
  await page.getByRole("button", { name: /ส่งให้ AI วิเคราะห์/ }).click();
  await page.getByRole("button", { name: /ตรวจลูกถัดไปในล็อตนี้/ }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /ตรวจลูกถัดไปในล็อตนี้/ }).click();
  await page.getByText("ตรวจแล้ว 1 ลูก").waitFor();

  await page.getByRole("link", { name: /ประวัติ/ }).click();
  await page.getByRole("button", { name: "สวนลุงดำ" }).click();
  await page.getByText("สรุปล็อต สวนลุงดำ").waitFor();
  const cells = await page.locator("dl dd").allInnerTexts();
  if (cells.join(",") !== "3,1,1,1") throw new Error("lot summary was " + cells.join(","));
  await shot(page, "f4-lot-summary");
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 5. Shareable inspection certificate
// ---------------------------------------------------------------------------
check("certificate: builds a PNG with the shop on it", async (browser) => {
  const { ctx, page } = await open(browser, { user: MIDDLEMAN, history: [record("c1")] });
  // Force the download path (headless has no share sheet to drive).
  await ctx.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true });
  });
  await page.goto(URL + "#/app/analysis/c1");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /แชร์ใบรับรองผลตรวจ/ }).click(),
  ]);
  const file = path.join(SHOTS, "f5-certificate.png");
  await download.saveAs(file);
  const png = fs.readFileSync(file);
  if (png.readUInt32BE(16) !== 1080 || png.readUInt32BE(20) !== 1350) {
    throw new Error("certificate is not 1080x1350");
  }
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 6. Monthly summary
// ---------------------------------------------------------------------------
check("monthly: profile shows this month vs last month", async (browser) => {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15).getTime();
  const h = [
    record("m1", { lot: "L1", result: { ripenessPercent: 80 } }),
    record("m2", { lot: "L1", result: { ripenessPercent: 92 } }),
    record("m3", { result: { ripenessPercent: 55 } }),
    record("p1", { createdAt: lastMonth }),
  ];
  const { ctx, page } = await open(browser, { user: MIDDLEMAN, history: h });
  await page.goto(URL + "#/app/profile");
  await page.getByText(/^สรุปเดือน/).waitFor();
  await page.getByText("เดือนก่อนตรวจ 1 ลูก").waitFor();
  await page.getByText("1 ล็อต").waitFor();
  const cells = await page.locator("dl dd").allInnerTexts();
  if (cells.join(",") !== "3,1,1,1") throw new Error("month summary was " + cells.join(","));
  await page.getByText(/^สรุปเดือน/).scrollIntoViewIfNeeded();
  await shot(page, "f6-monthly");
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 7. Variety
// ---------------------------------------------------------------------------
check("variety: picking one shows its tip and is saved on the result", async (browser) => {
  const { ctx, page } = await open(browser, { user: CONSUMER });
  await page.goto(URL + "#/app");
  await page.getByRole("radio", { name: "หมอนทอง" }).click();
  await page.getByText(/ร่องหนามห่าง/).waitFor();
  await shot(page, "f7-variety");
  const gal = page.locator('input[accept="image/*"]:not([capture])');
  for (const i of [0, 1, 2]) {
    await gal.nth(i).setInputFiles({ name: `d${i}.png`, mimeType: "image/png", buffer: Buffer.from(DARK_PNG, "base64") });
  }
  await page.locator('input[accept="audio/*"]').setInputFiles({ name: "k.wav", mimeType: "audio/wav", buffer: wav() });
  await page.getByRole("button", { name: /ส่งให้ AI วิเคราะห์/ }).click();
  await page.getByText("พันธุ์", { exact: true }).waitFor({ timeout: 15000 });
  await page.getByText("หมอนทอง", { exact: true }).waitFor();
  await ctx.close();
});

// ---------------------------------------------------------------------------
// 8. Offline
// ---------------------------------------------------------------------------
check("offline: capture is queued offline and analysed when back online", async (browser) => {
  const { ctx, page } = await open(browser, { user: CONSUMER });
  await page.goto(URL + "#/app");
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();
  await ctx.setOffline(true);
  await page.getByText(/ออฟไลน์อยู่/).waitFor();
  const gal = page.locator('input[accept="image/*"]:not([capture])');
  for (const i of [0, 1, 2]) {
    await gal.nth(i).setInputFiles({ name: `d${i}.png`, mimeType: "image/png", buffer: Buffer.from(DARK_PNG, "base64") });
  }
  await page.locator('input[accept="audio/*"]').setInputFiles({ name: "k.wav", mimeType: "audio/wav", buffer: wav() });
  await page.getByRole("button", { name: /เก็บไว้ส่งเมื่อมีสัญญาณ/ }).click();
  await page.getByText("รอส่งวิเคราะห์ 1 ลูก").waitFor();
  await page.getByText("ถ่ายรูป 3 มุม (0/3)").waitFor(); // form was reset
  await shot(page, "f8-offline-queued");

  await ctx.setOffline(false);
  await page.getByText("รอส่งวิเคราะห์ 1 ลูก").waitFor({ state: "detached", timeout: 15000 });
  await page.getByRole("link", { name: /ประวัติ/ }).click();
  await page.getByText(/ความสุก \d+%/).waitFor();
  await ctx.close();
});

// Needs a production build (the service worker is off in dev):
// (VERCEL=1 builds at base "/", which is what `vite preview` serves):
//   VERCEL=1 npm run build && npx vite preview --port 5175
//   PREVIEW_URL=http://localhost:5175/ node scripts/features.cjs
check("offline: installed app shell opens with no connection", async (browser) => {
  const preview = process.env.PREVIEW_URL;
  if (!preview) throw new Error("set PREVIEW_URL to a `vite preview` server to run this check");
  const { ctx, page } = await open(browser, { user: CONSUMER });
  await page.goto(preview + "#/app");
  await page.waitForFunction(
    async () => !!(await navigator.serviceWorker.getRegistration())?.active,
    null,
    { timeout: 15000 },
  );
  await page.reload(); // second load goes through the now-active worker
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();
  await ctx.setOffline(true);
  await page.reload();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();
  await shot(page, "f8-offline-shell");
  await ctx.close();
});

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({
    executablePath: BROWSER,
    headless: true,
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
  });
  let failed = 0;
  const only = process.argv[2];
  try {
    for (const c of CHECKS) {
      if (only && !c.name.startsWith(only)) continue;
      try {
        await c.fn(browser);
        console.log(`  OK   ${c.name}`);
      } catch (e) {
        failed++;
        console.log(`  FAIL ${c.name}\n       ${e.message.split("\n")[0]}`);
      }
    }
  } finally {
    await browser.close();
  }
  if (errors.length) {
    failed++;
    console.error("Page errors:\n" + errors.join("\n"));
  }
  if (failed) {
    console.error(`\n${failed} feature check(s) failed`);
    process.exit(1);
  }
  console.log("\nAll feature checks passed");
})();
