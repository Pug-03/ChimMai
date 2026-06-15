/* Verify a PAID merchant (small shop) can upgrade to a bigger plan (large shop),
   with the current plan shown as "in use". Headless Edge. */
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
async function payCard(page, payRe) {
  await page.getByText("กสิกรไทย").click();
  await page.getByText("บัตรเครดิต / เดบิต").click();
  await page.getByPlaceholder("1234 5678 9012 3456").fill("4111111111111111");
  await page.getByPlaceholder("SOMCHAI JAIDEE").fill("SOMCHAI JAIDEE");
  await page.getByPlaceholder("12/27").fill("1227");
  await page.getByPlaceholder("•••").fill("123");
  await page.getByRole("button", { name: payRe }).click();
  await page.getByText("ชำระเงินสำเร็จ!").waitFor({ timeout: 15000 });
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Register merchant and buy the SMALL shop 1-month plan (299).
  await page.goto(URL, { waitUntil: "domcontentloaded" });
  await page.getByText("พ่อค้าแม่ค้าคนกลาง").click();
  await page.getByPlaceholder("สมชาย", { exact: true }).fill("สมศักดิ์");
  await page.getByPlaceholder("ใจดี").fill("ค้าขาย");
  await page.getByPlaceholder("ร้านทุเรียนลุงสมชาย").fill("ร้านรายเล็ก");
  await page.getByPlaceholder("0XX-XXX-XXXX").fill("0822223333");
  await page.locator('input[type="file"]').setInputFiles({ name: "s.png", mimeType: "image/png", buffer: PNG });
  await page.getByAltText("รูปหน้าร้านของคุณ").waitFor();
  await page.getByRole("button", { name: /ถัดไป/ }).click();
  await verifyEmail(page);
  await page.getByRole("heading", { name: "เลือกแพ็กเกจ" }).waitFor();
  await page.getByText("ร้านรายเล็ก 1 เดือน").click();
  await page.getByText("เลือกธนาคารของคุณ").waitFor();
  await page.getByPlaceholder("yourname@gmail.com").fill("small@demo.com");
  await payCard(page, /จ่าย 299/);
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียน/ }).click();
  await page.getByRole("heading", { name: /ถ่ายรูป 3 มุม/ }).waitFor();

  // Profile shows small-shop plan + upgrade button.
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("ร้านรายเล็ก 1 เดือน").waitFor();
  await page.getByRole("button", { name: /อัปเกรดแพ็กเกจ/ }).click();

  // Upgrade page: current plan banner + small-shop card badged "ใช้อยู่" & disabled.
  await page.getByText("แพ็กเกจปัจจุบัน: ร้านรายเล็ก 1 เดือน").waitFor();
  await page.getByText("ใช้อยู่").waitFor();
  await shot(page, "up1-current-marked");
  const smallBtn = page.getByRole("button", { name: /ร้านรายเล็ก 1 เดือน/ });
  if (!(await smallBtn.isDisabled())) throw new Error("current small-shop card should be disabled");
  console.log("  OK current plan is badged and disabled");

  // Expand to LARGE shop 1-month (359).
  await page.getByText("ร้านรายใหญ่ 1 เดือน").click();
  await page.getByText("เลือกธนาคารของคุณ").waitFor();
  await page.getByPlaceholder("yourname@gmail.com").fill("large@demo.com");
  await payCard(page, /จ่าย 359/);
  await page.getByRole("button", { name: /เริ่มวิเคราะห์ทุเรียน/ }).click();

  // Profile now shows the large-shop plan.
  await page.getByRole("link", { name: /โปรไฟล์/ }).click();
  await page.getByText("ร้านรายใหญ่ 1 เดือน").waitFor();
  await page.getByText("ไม่จำกัด • 3-5 เครื่อง").waitFor();
  await shot(page, "up2-upgraded-large");

  await browser.close();
  if (errors.length) { console.error("FAIL page errors:\n" + errors.join("\n")); process.exit(1); }
  console.log("\nOK small -> large upgrade verified");
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
