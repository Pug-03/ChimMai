/*
 * Captures the current UI into docs/app-screens/, in three folders:
 *   1-merchant-signup  landing → merchant signup → OTP → package → payment
 *   2-consumer-signup  consumer signup → OTP → login
 *   3-in-app           everything after signing in (scan, result, AI, map…)
 *
 *   npm run dev                                   # terminal 1
 *   SMOKE_BROWSER=/path/to/chrome node scripts/capture-screens.cjs
 *
 * Images are full-device iPhone screenshots (default iPhone 14 Pro / 15 / 16:
 * 393x852 pt at 3x = 1179x2556 px) ready for an iPhone mockup template: the app
 * is rendered inside the safe area, and the status-bar / Dynamic Island strip
 * at the top and the home-indicator strip at the bottom are filled with the
 * colour of the app's edge there, as on a real phone.
 *
 * Optional: SCREENS_URL (default http://localhost:5173/), SCREENS_SIZE ("393x852"),
 * SCREENS_SAFE ("59x34" = top x bottom inset in points), SCREENS_SCALE (3).
 */
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const URL = process.env.SCREENS_URL || "http://localhost:5173/";
const [W, H] = (process.env.SCREENS_SIZE || "393x852").split("x").map(Number);
const [SAFE_TOP, SAFE_BOTTOM] = (process.env.SCREENS_SAFE || "59x34").split("x").map(Number);
const SCALE = Number(process.env.SCREENS_SCALE || 3);
// The app itself only gets the area between the status bar and the home bar.
const APP_H = H - SAFE_TOP - SAFE_BOTTOM;
const OUT = path.join(__dirname, "..", "docs", "app-screens");
const DURIAN = fs.readFileSync(path.join(__dirname, "..", "src", "assets", "durian-mascot.png"));

const CONSUMER = { role: "consumer", firstName: "ป้าแดง", phone: "+66 0812345678", plan: "consumer", createdAt: Date.now() };
const MERCHANT = {
  role: "middleman",
  firstName: "สมชาย",
  lastName: "ใจดี",
  shopName: "ร้านทุเรียนสมชาย",
  phone: "+66 0812345679",
  plan: "month1_small",
  shopLocation: "ตลาดไท ปทุมธานี",
  shopCoords: { lat: 14.0796, lng: 100.6205 },
  createdAt: Date.now(),
};

/** Short square-wave WAV standing in for a recorded knock. */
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

/** A small JPEG thumbnail so seeded history fits in localStorage. */
async function thumbDataUrl(browser) {
  const p = await browser.newPage();
  const url = await p.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = Math.round((img.height / img.width) * 200);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  }, DURIAN.toString("base64"));
  await p.close();
  return url;
}

function record(id, img, { percent, label, days, ago, lot, outcome }) {
  return {
    id,
    createdAt: Date.now() - ago,
    variety: "monthong",
    ...(lot ? { lot } : {}),
    ...(outcome ? { outcome } : {}),
    photos: { stem: img, body: img, bottom: img },
    audio: "",
    result: {
      isRealDurian: true,
      realConfidence: 96,
      ripenessPercent: percent,
      ripenessLabel: label,
      daysToEat: days,
      suggestion: "วางไว้ในที่ร่ม อากาศถ่ายเท อย่าแช่ตู้เย็นก่อนสุก",
      knockNote: "เสียงโปร่งปานกลาง",
      summary: "",
    },
    chat: [{ from: "ai", text: `ทุเรียนลูกนี้ความสุกประมาณ ${percent}% ${days}ครับ`, time: Date.now() - ago }],
  };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.SMOKE_BROWSER || undefined });
  const IMG = await thumbDataUrl(browser);
  const HISTORY = [
    record("h1", IMG, { percent: 78, label: "เกือบสุก", days: "กินได้ใน 2–3 วัน", ago: 3600e3, lot: "สวนลุงดำ" }),
    record("h2", IMG, { percent: 40, label: "ยังไม่สุก", days: "อีกประมาณ 5–6 วัน", ago: 2 * 3600e3, lot: "สวนลุงดำ" }),
    record("h3", IMG, { percent: 92, label: "สุกพอดี", days: "กินได้วันนี้", ago: 26 * 3600e3 }),
  ];

  let n = { "1-merchant-signup": 0, "2-consumer-signup": 0, "3-in-app": 0 };
  for (const dir of Object.keys(n)) {
    fs.rmSync(path.join(OUT, dir), { recursive: true, force: true });
    fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  }

  /** Fresh phone-sized page with seeded storage. */
  async function phone({ user = null, history = [], extra = {} } = {}) {
    const ctx = await browser.newContext({
      viewport: { width: W, height: APP_H },
      deviceScaleFactor: SCALE,
      isMobile: true,
      hasTouch: true,
      geolocation: { latitude: 13.76, longitude: 100.5 },
      permissions: ["geolocation", "camera"],
    });
    await ctx.addInitScript(
      ([u, h, x, m]) => {
        if (sessionStorage.getItem("__seeded")) return;
        sessionStorage.setItem("__seeded", "1");
        localStorage.clear();
        localStorage.setItem("duriansense.lang", "th");
        if (u) localStorage.setItem("duriansense.user", JSON.stringify(u));
        localStorage.setItem("duriansense.history", JSON.stringify(h));
        localStorage.setItem("duriansense.accounts", JSON.stringify([m]));
        for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v);
      },
      [user, history, extra, MERCHANT],
    );
    const page = await ctx.newPage();
    return { ctx, page };
  }

  async function go(page, hash) {
    await page.goto(URL + hash);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(900);
  }

  // One blank page used to composite the safe-area strips onto each shot.
  const canvasPage = await browser.newPage();

  /** Pad a screenshot with status-bar and home-bar strips coloured like its edges. */
  async function toDeviceFrame(png) {
    const out = await canvasPage.evaluate(
      async ([b64, top, bottom, scale]) => {
        const img = new Image();
        img.src = "data:image/png;base64," + b64;
        await img.decode();
        const t = top * scale;
        const btm = bottom * scale;
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height + t + btm;
        const g = c.getContext("2d");
        g.drawImage(img, 0, t);
        // Sample the app's first and last pixel rows (left edge, clear of rounded corners).
        const topColor = g.getImageData(4, t + 1, 1, 1).data;
        const bottomColor = g.getImageData(4, t + img.height - 2, 1, 1).data;
        g.fillStyle = `rgb(${topColor[0]},${topColor[1]},${topColor[2]})`;
        g.fillRect(0, 0, c.width, t);
        g.fillStyle = `rgb(${bottomColor[0]},${bottomColor[1]},${bottomColor[2]})`;
        g.fillRect(0, t + img.height, c.width, btm);
        return c.toDataURL("image/png").split(",")[1];
      },
      [png.toString("base64"), SAFE_TOP, SAFE_BOTTOM, SCALE],
    );
    return Buffer.from(out, "base64");
  }

  async function snap(page, dir, name) {
    await page.waitForTimeout(500);
    const file = `${String(++n[dir]).padStart(2, "0")}-${name}.png`;
    fs.writeFileSync(path.join(OUT, dir, file), await toDeviceFrame(await page.screenshot()));
    console.log(`  ${dir}/${file}`);
  }

  const next = (page) => page.getByRole("button", { name: /ถัดไป/ }).click();
  async function otp(page) {
    for (let i = 0; i < 6; i++) await page.getByLabel(`รหัสหลักที่ ${i + 1}`).fill("123456"[i]);
  }

  // --- 1. Merchant signup ----------------------------------------------------
  {
    const D = "1-merchant-signup";
    const { ctx, page } = await phone();
    await go(page, "#/");
    await snap(page, D, "landing");
    await page.getByRole("button", { name: /ภาษา/ }).click();
    await snap(page, D, "landing-language-menu");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /พ่อค้าแม่ค้าคนกลาง/ }).click();
    await page.waitForTimeout(600);
    await snap(page, D, "shop-form-empty");
    await next(page);
    await snap(page, D, "shop-form-error");
    await page.getByLabel(/^ชื่อ$/).fill("สมชาย");
    await page.getByLabel(/นามสกุล/).fill("ใจดี");
    await page.getByLabel(/ชื่อร้าน/).fill("ร้านทุเรียนสมชาย");
    await page.getByLabel(/เบอร์/).fill("0812345679");
    await snap(page, D, "shop-form-filled");
    await page.getByText("ข้อมูลร้านเพิ่มเติม").click();
    await snap(page, D, "shop-form-more-details");
    await next(page);
    await page.waitForTimeout(500);
    await snap(page, D, "verify-phone-otp");
    await otp(page);
    await page.waitForTimeout(2000);
    await snap(page, D, "choose-package");
    await page.getByRole("button", { name: /ร้านรายเล็ก/ }).first().click();
    await page.waitForTimeout(800);
    await snap(page, D, "payment-choose-bank");
    await page.locator("button", { hasText: /กสิกร/ }).first().click();
    await page.waitForTimeout(500);
    await snap(page, D, "payment-method");
    await page.getByRole("button", { name: /บัตร/ }).first().click();
    await page.waitForTimeout(500);
    await snap(page, D, "payment-card");
    await ctx.close();
  }

  // --- 2. Consumer signup ----------------------------------------------------
  {
    const D = "2-consumer-signup";
    const { ctx, page } = await phone();
    await go(page, "#/");
    await page.getByRole("button", { name: /ลูกค้าทั่วไป/ }).click();
    await page.waitForTimeout(600);
    await snap(page, D, "consumer-form-empty");
    await page.getByLabel(/ชื่อเล่น/).fill("ป้าแดง");
    await page.getByLabel(/เบอร์/).fill("0812345678");
    await snap(page, D, "consumer-form-filled");
    await next(page);
    await page.waitForTimeout(500);
    await snap(page, D, "verify-phone-otp");
    await otp(page);
    await page.waitForTimeout(2200);
    await snap(page, D, "first-screen-after-signup");
    await ctx.close();

    const login = await phone();
    await go(login.page, "#/login");
    await snap(login.page, D, "login-returning-user");
    await login.ctx.close();
  }

  // --- 3. Inside the app -----------------------------------------------------
  {
    const D = "3-in-app";
    // Analyse: the 4-step wizard with real-looking photos and a sound file.
    {
      const { ctx, page } = await phone({ user: CONSUMER });
      await go(page, "#/app");
      await snap(page, D, "scan-step1-variety");
      await page.getByRole("radio", { name: "หมอนทอง" }).click();
      await snap(page, D, "scan-step1-variety-picked");
      await next(page);
      await snap(page, D, "scan-step2-photos-empty");
      const gal = page.locator('input[type="file"][accept="image/*"]:not([capture])');
      for (const i of [0, 1, 2]) await gal.nth(i).setInputFiles({ name: `d${i}.png`, mimeType: "image/png", buffer: DURIAN });
      await page.waitForTimeout(3800);
      await snap(page, D, "scan-step2-photos-done");
      await next(page);
      await snap(page, D, "scan-step3-knock");
      await page.locator('input[accept="audio/*"]').setInputFiles({ name: "knock.wav", mimeType: "audio/wav", buffer: wav() });
      await page.waitForTimeout(800);
      await snap(page, D, "scan-step3-knock-done");
      await next(page);
      await snap(page, D, "scan-step4-review");
      await page.getByRole("button", { name: /ส่งให้ AI วิเคราะห์/ }).click();
      await page.getByRole("button", { name: /ตรวจลูกต่อไป/ }).waitFor({ timeout: 15000 });
      await page.waitForTimeout(3200); // let the "sound uploaded" toast fade
      await snap(page, D, "scan-result");
      await ctx.close();
    }
    // Same wizard, merchant, with the lot bar and a finished knock recording.
    {
      const { ctx, page } = await phone({ user: MERCHANT, history: HISTORY });
      await go(page, "#/app");
      await snap(page, D, "scan-step1-merchant-lot");
      await ctx.close();
    }
    // Result page: verdict, details, Ask-AI tab.
    {
      const { ctx, page } = await phone({ user: CONSUMER, history: HISTORY });
      await go(page, "#/app/analysis/h2");
      await snap(page, D, "result-verdict");
      await page.getByText("รายละเอียดผลตรวจ").click();
      await snap(page, D, "result-details");
      await page.getByRole("tab", { name: /ถาม AI/ }).click();
      await snap(page, D, "result-ask-ai-tab");
      await go(page, "#/app/ask");
      await snap(page, D, "ask-ai-topics");
      await page.getByRole("button", { name: "ดูยังไงว่าสุก" }).click();
      await page.waitForTimeout(1600);
      await snap(page, D, "ask-ai-answer");
      await go(page, "#/app/history");
      await snap(page, D, "history-by-day");
      await go(page, "#/app/shops");
      await page.waitForTimeout(1500);
      await snap(page, D, "shops-map");
      await page.getByRole("button", { name: /หาร้านใกล้ฉัน/ }).click();
      await page.waitForTimeout(2500);
      await snap(page, D, "shops-near-me");
      await go(page, "#/app/profile");
      await snap(page, D, "profile-consumer");
      await go(page, "#/app/topup");
      await snap(page, D, "topup");
      await ctx.close();
    }
    // Merchant-only screens.
    {
      const { ctx, page } = await phone({ user: MERCHANT, history: HISTORY });
      await go(page, "#/app/history");
      await page.getByRole("button", { name: "สวนลุงดำ" }).click();
      await snap(page, D, "history-lot-summary");
      await go(page, "#/app/profile");
      await snap(page, D, "profile-merchant");
      await go(page, "#/app/shop-location");
      await page.waitForTimeout(1500);
      await snap(page, D, "shop-pin-location");
      await go(page, "#/app/upgrade");
      await snap(page, D, "upgrade-plans");
      await go(page, "#/app/cancel");
      await snap(page, D, "cancel-plan");
      await go(page, "#/app/profile");
      await page.getByRole("button", { name: /ออกจากระบบ/ }).click();
      await page.waitForTimeout(600);
      await snap(page, D, "logout-confirm");
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\nSaved to ${OUT}`);
})().catch((e) => {
  console.error("capture failed:", e.message);
  process.exit(1);
});
