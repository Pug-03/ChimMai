/* Close-up of the registration title bar + its computed styles. */
const { chromium } = require("playwright-core");
const path = require("path");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SHOTS = path.join(__dirname, "..", "smoke-shots");

(async () => {
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 820 },
    deviceScaleFactor: 3,
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:5173/#/register/consumer", {
    waitUntil: "domcontentloaded",
  });
  await page.getByText("สมัครสำหรับลูกค้า").waitFor();
  await page.evaluate(() => document.fonts.ready);

  const info = await page.evaluate(() => {
    const header = document.querySelector("header");
    const cs = getComputedStyle(header);
    const r = header.getBoundingClientRect();
    const shell = header.parentElement;
    const sr = shell.getBoundingClientRect();
    const h1 = header.querySelector("h1");
    const hr = h1.getBoundingClientRect();
    return {
      shell: { x: sr.x, top: sr.top, width: Math.round(sr.width) },
      header: {
        top: r.top,
        height: Math.round(r.height),
        width: Math.round(r.width),
        bg: cs.backgroundColor,
        padding: cs.padding,
        position: cs.position,
        alignItems: cs.alignItems,
      },
      title: {
        text: h1.textContent,
        height: Math.round(hr.height),
        truncated: h1.scrollWidth > h1.clientWidth + 1,
      },
    };
  });
  console.log(JSON.stringify(info, null, 2));

  await page.screenshot({
    path: path.join(SHOTS, "insp-header.png"),
    clip: { x: 0, y: 0, width: 390, height: 72 },
  });
  await browser.close();
})().catch((e) => {
  console.error("failed:", e.message);
  process.exit(1);
});
