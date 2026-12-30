import { writeFile } from "node:fs/promises";

const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 1,
});
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(700);

const results = [];
for (const id of ["marketing", "creator", "builder", "explorer"]) {
  if (id !== "marketing") {
    await page.locator(".identity-arrows button").last().click();
    await page.waitForTimeout(880);
  }
  await page.screenshot({
    path: `/private/tmp/identity-${id}-current.png`,
    fullPage: false,
  });
  results.push(
    await page.evaluate(() => {
      const image = document.querySelector(".identity-figure.is-active img");
      const rect = image.getBoundingClientRect();
      const scale = Math.min(
        rect.width / image.naturalWidth,
        rect.height / image.naturalHeight,
      );
      return {
        identity: document.querySelector(
          ".identity-manifesto.is-active .identity-title",
        )?.innerText,
        asset: image.getAttribute("src"),
        natural: [image.naturalWidth, image.naturalHeight],
        box: [
          Math.round(rect.x),
          Math.round(rect.y),
          Math.round(rect.width),
          Math.round(rect.height),
        ],
        rendered: [
          Math.round(image.naturalWidth * scale),
          Math.round(image.naturalHeight * scale),
        ],
      };
    }),
  );
}
console.log(JSON.stringify(results, null, 2));
await writeFile(
  "/private/tmp/all-identities-metrics.json",
  JSON.stringify(results, null, 2),
);
await browser.close();
