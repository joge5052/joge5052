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
const consoleErrors = [];
const failedRequests = [];

page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("requestfailed", (request) => {
  failedRequests.push(`${request.url()} - ${request.failure()?.errorText}`);
});

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.screenshot({
  path: "/private/tmp/identity-marketing-1600.png",
  fullPage: false,
});

const metrics = await page.evaluate(() => {
  const box = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    };
  };

  const activeFigure = document.querySelector(".identity-figure.is-active img");
  return {
    viewport: [window.innerWidth, window.innerHeight],
    activeIdentity: document.querySelector(
      ".identity-manifesto.is-active .identity-title",
    )?.innerText,
    boxes: {
      profile: box(".identity-profile-head"),
      word: box(".identity-word"),
      figure: box(".identity-figure.is-active img"),
      manifesto: box(".identity-manifesto.is-active"),
      roles: box(".identity-title"),
      controls: box(".identity-controls"),
    },
    figure: activeFigure
      ? {
          naturalWidth: activeFigure.naturalWidth,
          naturalHeight: activeFigure.naturalHeight,
          complete: activeFigure.complete,
        }
      : null,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
});

await page.locator(".identity-arrows button").last().click();
await page.waitForTimeout(180);
await page.screenshot({
  path: "/private/tmp/identity-transition-1600.png",
  fullPage: false,
});
await page.waitForTimeout(900);
await page.screenshot({
  path: "/private/tmp/identity-creator-1600.png",
  fullPage: false,
});
const nextIdentity = await page
  .locator(".identity-manifesto.is-active .identity-title")
  .innerText();

metrics.consoleErrors = consoleErrors;
metrics.failedRequests = failedRequests;
metrics.nextIdentity = nextIdentity;

await writeFile(
  "/private/tmp/identity-preview-metrics.json",
  JSON.stringify(metrics, null, 2),
);
console.log(JSON.stringify(metrics, null, 2));
await browser.close();
