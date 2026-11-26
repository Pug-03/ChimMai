/* End-to-end smoke test driving the app in headless Edge via playwright-core. */
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const URL = process.env.SMOKE_URL || "http://localhost:5173/";
// Windows uses the installed Edge; elsewhere fall back to Playwright's own
// cached Chromium (override with SMOKE_BROWSER=/path/to/chrome).
const EDGE =
  process.env.SMOKE_BROWSER ||
  (process.platform === "win32"
    ? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
    : undefined);
const SHOTS = path.join(__dirname, "..", "smoke-shots");

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

function makeWav() {
  const sampleRate = 8000;
  const seconds = 0.3;
  const n = Math.floor(sampleRate * seconds);
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.sin(i / 8) > 0 ? 8000 : -8000, i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const errors = [];

async function shot(page, name) {
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
  console.log(`  [shot] ${name}.png`);
}

async function verifyEmail(page) {
  const code = "123456";
  for (let i = 0; i < code.length; i++) {
    await page.getByLabel(`รหัสหลักที่ ${i + 1}`).fill(code[i]);
  }
  await page.getByRole("button", { name: /ยืนยันรหัส/ }).click();
}

async function consumerFlow(browser) {
  console.log("- Consumer flow -");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.grantPermissions(["camera"]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`consumer: ${e.message}`));

  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByText("คุณคือใคร?").waitFor();
  await shot(page, "01-landing");

  await page.getByText("ลูกค้าทั่วไป").click();
  await page.getByText("ชื่อเล่น", { exact: false }).waitFor();
  await page.getByPlaceholder("ป้าแดง").fill("ป้าทดสอบ");
  await page.getByPlaceholder("0XX-XXX-XXXX").fill("0812345678");
  await shot(page, "02-consumer-register");
  await page.getByRole("button", { name: /ถัดไป/ }).click();
  await page.getByText("ยืนยันเบอร์โทรของคุณ").waitFor();
  await shot(page, "03-phone-verify");
  await verifyEmail(page);

  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();
  await shot(page, "04-analyze-home");

  // Photo 1 (stem): in-app camera - open, shutter, capture a frame.
  await page.getByRole("button", { name: "ถ่ายรูป" }).first().click();
  await page.getByText("รูปจะไม่ถูกบันทึกลงเครื่อง").waitFor();
  await page
    .getByText("กำลังเปิดกล้อง...")
    .waitFor({ state: "hidden" })
    .catch(() => {});
  await shot(page, "04b-camera");
  await page.getByLabel("กดถ่ายรูป").click();
  await page.getByAltText("รูปขั้ว (ด้านบน)").waitFor();

  // Photos 2 & 3 (body, bottom): gallery picker.
  const galInputs = page.locator('input[accept="image/*"]:not([capture])');
  for (const i of [1, 2]) {
    await galInputs.nth(i).setInputFiles({
      name: `durian-${i}.png`,
      mimeType: "image/png",
      buffer: PNG,
    });
  }
  // Upload knock audio
  await page.locator('input[accept="audio/*"]').setInputFiles({
    name: "knock.wav",
    mimeType: "audio/wav",
    buffer: makeWav(),
  });
  await page.getByRole("button", { name: /ส่งให้ AI วิเคราะห์/ }).waitFor();
  await shot(page, "05-analyze-ready");
  await page.getByRole("button", { name: /ส่งให้ AI วิเคราะห์/ }).click();

  await page.getByText(/ความสุกประมาณ/).waitFor({ timeout: 15000 });
  await shot(page, "06-ai-result");

  // Follow-up question
  await page.getByLabel("พิมพ์คำถามถึง AI").fill("เก็บได้กี่วัน");
  await page.getByLabel("ส่งคำถาม").click();
  await page
    .getByText(/เคล็ดลับ|ตู้เย็น|เก็บทั้งลูก|แช่แข็ง/)
    .waitFor({ timeout: 10000 });
  await shot(page, "07-ai-followup");

  // Back to home, then History
  await page.getByLabel("ย้อนกลับ").click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();
  await page.getByRole("link", { name: /ประวัติ/ }).click();
  await page.getByText(/ความสุก \d+%/).waitFor();
  await shot(page, "08-history");

  // Profile with quota
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("สแกนทั้งหมด").waitFor();
  await page.getByText("1/4 ลูก").waitFor();
  await shot(page, "09-profile");

  // Consumer top-up: buy +5 lifetime analyses (39 THB) from the profile.
  await page.getByRole("button", { name: /เติม \+5/ }).click();
  await page.getByRole("heading", { name: "เติมโควต้า" }).waitFor();
  await shot(page, "17-topup-bank");
  await page.getByPlaceholder("yourname@gmail.com").fill("pa@demo.com");
  await page.getByText("กสิกรไทย").click();
  await page.getByText("บัตรเครดิต / เดบิต").click();
  await page.getByPlaceholder("1234 5678 9012 3456").fill("4111111111111111");
  await page.getByPlaceholder("SOMCHAI JAIDEE").fill("PA TESTING");
  await page.getByPlaceholder("12/27").fill("1227");
  await page.getByPlaceholder("•••").fill("123");
  await page.getByRole("button", { name: /จ่าย 39/ }).click();
  await page.getByText("ชำระเงินสำเร็จ!").waitFor({ timeout: 15000 });
  await shot(page, "18-topup-success");
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียน/ }).click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();

  // Profile now shows the purchased lifetime credits.
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText(/โควต้าเติมเงินคงเหลือ 5 ลูก/).waitFor();
  await shot(page, "19-profile-bonus");

  await ctx.close();
  console.log("  OK consumer flow");
}

async function middlemanFlow(browser) {
  console.log("- Middleman flow -");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`middleman: ${e.message}`));

  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByText("พ่อค้าแม่ค้าคนกลาง").click();
  await page.getByPlaceholder("สมชาย", { exact: true }).fill("สมชาย");
  await page.getByPlaceholder("ใจดี").fill("ใจดี");
  await page.getByPlaceholder("ร้านทุเรียนลุงสมชาย").fill("ร้านทดสอบ");
  await page.getByPlaceholder("0XX-XXX-XXXX").fill("0898765432");
  await page.locator('input[type="file"]').setInputFiles({
    name: "shop.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await page.getByAltText("รูปหน้าร้านของคุณ").waitFor();
  await shot(page, "10-middleman-register");
  await page.getByRole("button", { name: /ถัดไป/ }).click();
  await verifyEmail(page);

  await page.getByRole("heading", { name: "เลือกแพ็กเกจ" }).waitFor();
  await page.getByText("ราคาโปรโมชั่น").waitFor();
  await shot(page, "11-packages");

  // Pick the large-shop 2-month promo (559 THB) -> payment
  await page.getByText("ร้านรายใหญ่ 2 เดือน").click();
  await page.getByText("เลือกธนาคารของคุณ").waitFor();
  await page.getByPlaceholder("yourname@gmail.com").fill("shop@demo.com");
  await shot(page, "12-payment-bank");
  await page.getByText("กสิกรไทย").click();
  await page.getByText("เลือกวิธีชำระเงิน").waitFor();
  await shot(page, "13-payment-method");
  await page.getByText("บัตรเครดิต / เดบิต").click();
  await page.getByPlaceholder("1234 5678 9012 3456").fill("4111111111111111");
  await page.getByPlaceholder("SOMCHAI JAIDEE").fill("SOMCHAI JAIDEE");
  await page.getByPlaceholder("12/27").fill("1227");
  await page.getByPlaceholder("•••").fill("123");
  await shot(page, "14-payment-card");
  await page.getByRole("button", { name: /จ่าย 559/ }).click();
  await page.getByText("ชำระเงินสำเร็จ!").waitFor({ timeout: 15000 });
  await shot(page, "15-payment-success");
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียนเลย/ }).click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();

  // Paid plan -> unlimited (no quota chip in header)
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("ไม่จำกัด • 3-5 เครื่อง").waitFor();
  await shot(page, "16-middleman-profile");

  await ctx.close();
  console.log("  OK middleman flow");
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({
    executablePath: EDGE,
    headless: true,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    await consumerFlow(browser);
    await middlemanFlow(browser);
  } finally {
    await browser.close();
  }
  if (errors.length) {
    console.error("FAIL Page errors:\n" + errors.join("\n"));
    process.exit(1);
  }
  console.log("\nAll smoke checks passed");
})().catch((e) => {
  console.error("FAIL Smoke test failed:", e.message);
  process.exit(1);
});
