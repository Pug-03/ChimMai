/* Verify the in-app merchant package upgrade flow end-to-end in headless Edge. */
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
  const code = "123456";
  for (let i = 0; i < code.length; i++) {
    await page.getByLabel(`รหัสหลักที่ ${i + 1}`).fill(code[i]);
  }
  await page.getByRole("button", { name: /ยืนยันรหัส/ }).click();
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Register a TRIAL merchant.
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByText("พ่อค้าแม่ค้าคนกลาง").click();
  await page.getByPlaceholder("สมชาย", { exact: true }).fill("สมหวัง");
  await page.getByPlaceholder("ใจดี").fill("รวยทรัพย์");
  await page.getByPlaceholder("ร้านทุเรียนลุงสมชาย").fill("ร้านทดลอง");
  await page.getByPlaceholder("0XX-XXX-XXXX").fill("0811112222");
  await page.locator('input[type="file"]').setInputFiles({
    name: "shop.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await page.getByAltText("รูปหน้าร้านของคุณ").waitFor();
  await page.getByRole("button", { name: /ถัดไป/ }).click();
  await verifyEmail(page);

  // Choose the FREE TRIAL package.
  await page.getByRole("heading", { name: "เลือกแพ็กเกจ" }).waitFor();
  await page.getByText("ทดลองใช้ฟรี").first().click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();

  // Profile should show the trial plan + an upgrade button.
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("ทดลองใช้ฟรี").waitFor();
  const upgradeBtn = page.getByRole("button", { name: /อัปเกรดแพ็กเกจ/ });
  await upgradeBtn.waitFor();
  await shot(page, "u1-profile-trial");

  // Click upgrade -> package list.
  await upgradeBtn.click();
  await page.getByText("เลือกแพ็กเกจที่ใช่สำหรับร้านของคุณ", { exact: false }).waitFor();
  await shot(page, "u2-upgrade-packages");

  // Pick the large-shop 2-month promo (559฿) -> payment.
  await page.getByText("ร้านรายใหญ่ 2 เดือน").click();
  await page.getByText("เลือกธนาคารของคุณ").waitFor();
  await page.getByPlaceholder("yourname@gmail.com").fill("shop2@demo.com");
  await page.getByText("กสิกรไทย").click();
  await page.getByText("บัตรเครดิต / เดบิต").click();
  await page.getByPlaceholder("1234 5678 9012 3456").fill("4111111111111111");
  await page.getByPlaceholder("SOMCHAI JAIDEE").fill("SOMWANG RUAYSAP");
  await page.getByPlaceholder("12/27").fill("1227");
  await page.getByPlaceholder("•••").fill("123");
  await shot(page, "u3-upgrade-card");
  await page.getByRole("button", { name: /จ่าย 559/ }).click();
  await page.getByText("ชำระเงินสำเร็จ!").waitFor({ timeout: 15000 });
  await shot(page, "u4-upgrade-success");

  // Back to profile: plan must now be the paid large-shop 2-month, unlimited.
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียน/ }).click();
  await page.getByText("ร้านรายใหญ่ 2 เดือน").waitFor();
  await page.getByText("ไม่จำกัด • 3-5 เครื่อง").waitFor();
  await shot(page, "u5-profile-upgraded");

  await browser.close();
  if (errors.length) {
    console.error("FAIL page errors:\n" + errors.join("\n"));
    process.exit(1);
  }
  console.log("\nOK upgrade flow verified");
})().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});
