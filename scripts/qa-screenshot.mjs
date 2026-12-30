import { writeFile } from "node:fs/promises";
import path from "node:path";

const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);
const outputDir = process.env.QA_OUTPUT_DIR || "/private/tmp";
const url = process.env.QA_URL || "http://127.0.0.1:5173/";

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
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

const metrics = await page.evaluate(() => ({
  viewport: [window.innerWidth, window.innerHeight],
  scrollHeight: document.documentElement.scrollHeight,
  navVisible: getComputedStyle(document.querySelector(".top-nav")).display,
  videos: [...document.querySelectorAll("video")].map((video) => ({
    readyState: video.readyState,
    paused: video.paused,
    duration: video.duration,
    currentTime: video.currentTime,
  })),
  sections: [...document.querySelectorAll("main > section")].map((section) => ({
    id: section.id,
    height: Math.round(section.getBoundingClientRect().height),
  })),
  overflow: [...document.querySelectorAll("*")]
    .filter(
      (element) =>
        element.scrollWidth > element.clientWidth + 2 &&
        getComputedStyle(element).overflowX === "visible",
    )
    .slice(0, 20)
    .map((element) => ({
      tag: element.tagName,
      className: String(element.className),
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    })),
}));

await page.screenshot({
  path: path.join(outputDir, "portfolio-hero-1600.png"),
  fullPage: false,
});
await page.screenshot({
  path: path.join(outputDir, "portfolio-full-1600.png"),
  fullPage: true,
});

const fixedNavChecks = [];
for (const sectionId of ["experience", "projects", "capabilities", "contact"]) {
  await page.evaluate((id) => {
    document.documentElement.style.scrollBehavior = "auto";
    const section = document.getElementById(id);
    if (section) window.scrollTo(0, section.offsetTop);
    window.dispatchEvent(new Event("scroll"));
  }, sectionId);
  await page.waitForTimeout(360);
  await page.screenshot({
    path: path.join(outputDir, `fixed-nav-${sectionId}.png`),
    fullPage: false,
  });
  fixedNavChecks.push(
    await page.evaluate((id) => {
      const header = document.querySelector(".site-header");
      const rect = header.getBoundingClientRect();
      return {
        section: id,
        className: header.className,
        top: Math.round(rect.top),
        height: Math.round(rect.height),
        position: getComputedStyle(header).position,
      };
    }, sectionId),
  );
}

await page.locator(".identity-bottom-right a").click();
await page.waitForTimeout(650);
const projectJumpWorked = await page.evaluate(() => window.scrollY > 800);

await page.locator(".copy-button").click();
await page.waitForTimeout(80);
const copyFeedback = await page.locator(".copy-button").innerText();

await page.waitForTimeout(8600);
const loopState = await page.evaluate(() =>
  [...document.querySelectorAll("video")].map((video) => ({
    currentTime: video.currentTime,
    paused: video.paused,
  })),
);

metrics.interaction = {
  projectJumpWorked,
  copyFeedback,
  loopState,
};
metrics.fixedNavChecks = fixedNavChecks;
metrics.consoleErrors = consoleErrors;
metrics.failedRequests = failedRequests;

await writeFile(
  path.join(outputDir, "portfolio-metrics.json"),
  JSON.stringify(metrics, null, 2),
);

console.log(JSON.stringify(metrics, null, 2));
await browser.close();
