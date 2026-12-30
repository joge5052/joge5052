import { mkdir } from "node:fs/promises";
import path from "node:path";

const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);

const outputDir = path.resolve("output/最终定版页面");
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 2,
});

await page.goto("http://127.0.0.1:5173/", {
  waitUntil: "networkidle",
});
await page.waitForTimeout(900);

const pages = [
  ["marketing", "01-营销人.png"],
  ["creator", "02-内容创意.png"],
  ["builder", "03-团队协同.png"],
  ["explorer", "04-项目管理.png"],
];

for (let index = 0; index < pages.length; index += 1) {
  if (index > 0) {
    await page.locator(".identity-arrows button").last().click();
    await page.waitForTimeout(900);
  }
  const [identity, filename] = pages[index];
  const active = await page.evaluate(() => {
    const image = document.querySelector(".identity-figure.is-active img");
    return image?.getAttribute("src") || "";
  });
  const file = path.join(outputDir, filename);
  await page.screenshot({ path: file, type: "png", fullPage: false });
  console.log(`${identity}: ${file} (source: ${active})`);
}

await browser.close();
