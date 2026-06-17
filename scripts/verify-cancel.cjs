/* Verify a paid merchant can cancel their package: reason list, validation,
   "other" free text, feedback stored, and plan reverts to trial. Headless Edge. */
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const URL = process.env.SMOKE_URL || "http://localhost:5173/";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SHOTS = path.join(__dirname, "..", "demo-shots");
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
async function shot(page, name) {
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true });
  console.log(`  [shot] ${name}.png`);
}
async function verifyEmail(page) {
  for (let i = 0; i < 6; i++) await page.getByLabel(`รหัสหลักที่ ${i + 1}`).fill("123456"[i]);
  await page.getByRole("button", { name: /ยืนยันรหัส/ }).click();
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Register merchant + buy small shop 1-month (299).
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByText("พ่อค้าแม่ค้าคนกลาง").click();
  await page.getByPlaceholder("สมชาย", { exact: true }).fill("สมปอง");
  await page.getByPlaceholder("ใจดี").fill("มั่งมี");
  await page.getByPlaceholder("ร้านทุเรียนลุงสมชาย").fill("ร้านยกเลิก");
  await page.getByPlaceholder("0XX-XXX-XXXX").fill("0844445555");
  await page.locator('input[type="file"]').setInputFiles({ name: "s.png", mimeType: "image/png", buffer: PNG });
  await page.getByAltText("รูปหน้าร้านของคุณ").waitFor();
  await page.getByRole("button", { name: /ถัดไป/ }).click();
  await verifyEmail(page);
  await page.getByRole("heading", { name: "เลือกแพ็กเกจ" }).waitFor();
  await page.getByText("ร้านรายเล็ก 1 เดือน").click();
  await page.getByText("เลือกธนาคารของคุณ").waitFor();
  await page.getByPlaceholder("yourname@gmail.com").fill("c@demo.com");
  await page.getByText("กสิกรไทย").click();
  await page.getByText("บัตรเครดิต / เดบิต").click();
  await page.getByPlaceholder("1234 5678 9012 3456").fill("4111111111111111");
  await page.getByPlaceholder("SOMCHAI JAIDEE").fill("SOMPONG MANGMEE");
  await page.getByPlaceholder("12/27").fill("1227");
  await page.getByPlaceholder("•••").fill("123");
  await page.getByRole("button", { name: /จ่าย 299/ }).click();
  await page.getByText("ชำระเงินสำเร็จ!").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียน/ }).click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();

  // Profile -> cancel button.
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("ร้านรายเล็ก 1 เดือน").waitFor();
  await page.getByRole("button", { name: "ยกเลิกแพ็กเกจ" }).click();

  // Cancel page: reasons listed point by point.
  await page.getByText("ช่วยบอกเหตุผลที่ยกเลิกหน่อย", { exact: false }).waitFor();
  for (const r of ["ราคาสูงเกินไป", "ไม่ค่อยได้ใช้งาน", "ฟีเจอร์ไม่ตรงกับที่ต้องการ",
                   "ผลวิเคราะห์ยังไม่แม่นยำพอ", "เจอบริการอื่นที่ดีกว่า", "อื่น ๆ"]) {
    await page.getByText(r, { exact: true }).waitFor();
  }
  await shot(page, "cx1-reasons");

  // Validation: confirm without a reason -> error.
  await page.getByRole("button", { name: "ยืนยันยกเลิกแพ็กเกจ" }).click();
  await page.getByText("เลือกเหตุผลก่อนนะครับ").waitFor();
  console.log("  OK validation blocks empty reason");

  // "Other" reveals a free-text box.
  await page.getByText("อื่น ๆ", { exact: true }).click();
  await page.getByPlaceholder("บอกเราเพิ่มเติมได้เลย...").waitFor();
  console.log("  OK 'other' shows a text box");

  // Pick a concrete reason and confirm.
  await page.getByText("ราคาสูงเกินไป", { exact: true }).click();
  await page.getByRole("button", { name: "ยืนยันยกเลิกแพ็กเกจ" }).click();

  // Back on profile: plan reverted to trial.
  await page.getByText("ทดลองใช้ฟรี").waitFor();
  await shot(page, "cx2-after-cancel");
  console.log("  OK plan reverted to trial");

  // Feedback was recorded in localStorage.
  const fb = await page.evaluate(() => localStorage.getItem("duriansense.cancelFeedback"));
  if (!fb || !JSON.parse(fb).some((e) => e.reason === "expensive")) {
    throw new Error("cancel feedback not stored: " + fb);
  }
  console.log("  OK feedback stored: " + fb);

  await browser.close();
  if (errors.length) { console.error("FAIL page errors:\n" + errors.join("\n")); process.exit(1); }
  console.log("\nOK cancel flow verified");
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
