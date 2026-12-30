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
await page.waitForTimeout(500);

const activeIdentity = () =>
  page.evaluate(
    () =>
      document.querySelector(
        '.identity-manifesto[aria-hidden="false"] .identity-title',
      )?.innerText,
  );

const result = {
  initial: await activeIdentity(),
};

await page.waitForTimeout(5100);
result.firstAutoChange = await activeIdentity();

await page.waitForTimeout(5000);
result.secondAutoChange = await activeIdentity();

await page.locator(".identity-arrows button").last().click();
await page.waitForTimeout(850);
result.afterManualChange = await activeIdentity();

await page.waitForTimeout(3500);
result.beforeResetDeadline = await activeIdentity();

await page.waitForTimeout(1800);
result.afterResetDeadline = await activeIdentity();

console.log(JSON.stringify(result, null, 2));
await browser.close();
