/* Inspect the registration steppers for clipping/overflow/wrapping. */
const { chromium } = require("playwright-core");
const path = require("path");

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SHOTS = path.join(__dirname, "..", "smoke-shots");

const PAGES = [
  { name: "consumer", hash: "#/register/consumer", header: "สมัครสำหรับลูกค้า" },
  { name: "middleman", hash: "#/register/middleman", header: "สมัครสำหรับพ่อค้าคนกลาง" },
];

(async () => {
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  for (const p of PAGES) {
    for (const width of [320, 360, 390]) {
      const ctx = await browser.newContext({ viewport: { width, height: 820 } });
      const page = await ctx.newPage();
      await page.goto(`http://localhost:5173/${p.hash}`, {
        waitUntil: "domcontentloaded",
      });
      await page.getByText(p.header).waitFor();

      const info = await page.evaluate(() => {
        const ol = document.querySelector("ol");
        if (!ol) return { found: false };
        const labels = Array.from(
          ol.querySelectorAll("li > span:last-child")
        ).map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: el.textContent,
            right: Math.round(r.right),
            width: Math.round(r.width),
            height: Math.round(r.height),
            lines: Math.round(r.height / 16),
            overflowing: el.scrollWidth > el.clientWidth + 1,
          };
        });
        return {
          viewportW: window.innerWidth,
          olOverflowX: ol.scrollWidth > ol.clientWidth + 1,
          labels,
        };
      });
      console.log(`\n=== ${p.name} @ ${width} ===`);
      console.log(JSON.stringify(info));

      await page.screenshot({
        path: path.join(SHOTS, `insp-${p.name}-${width}.png`),
        clip: { x: 0, y: 0, width, height: 170 },
      });
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => {
  console.error("inspect failed:", e.message);
  process.exit(1);
});
