const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);

const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 2,
});
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(700);

const thumbs = page.locator(".identity-thumb");
const secondThumb = thumbs.nth(1);
const secondBox = await secondThumb.boundingBox();
await page.mouse.move(secondBox.x + secondBox.width * 0.72, secondBox.y + 8);
await page.waitForTimeout(420);

const hoverState = await secondThumb.evaluate((button) => ({
  glowX: button.style.getPropertyValue("--glow-x"),
  glowY: button.style.getPropertyValue("--glow-y"),
  glowIntensity: button.style.getPropertyValue("--glow-intensity"),
  particleCount: button.querySelectorAll(".magic-control-particle").length,
}));

const panel = await page.locator(".identity-controls").boundingBox();
const clip = {
  x: Math.max(panel.x - 42, 0),
  y: Math.max(panel.y - 42, 0),
  width: panel.width + 140,
  height: panel.height + 84,
};
await page.screenshot({
  path: "/private/tmp/identity-magic-buttons-hover.png",
  clip,
});

const nextArrow = page.locator(".identity-arrow").last();
const arrowBox = await nextArrow.boundingBox();
await page.mouse.move(
  arrowBox.x + arrowBox.width * 0.68,
  arrowBox.y + arrowBox.height * 0.28,
);
await page.waitForTimeout(420);
const arrowHoverState = await nextArrow.evaluate((button) => ({
  glowX: button.style.getPropertyValue("--glow-x"),
  glowY: button.style.getPropertyValue("--glow-y"),
  glowIntensity: button.style.getPropertyValue("--glow-intensity"),
  particleCount: button.querySelectorAll(".magic-control-particle").length,
}));
await page.screenshot({
  path: "/private/tmp/identity-magic-arrow-hover.png",
  clip,
});

const thirdThumb = thumbs.nth(2);
const thirdBox = await thirdThumb.boundingBox();
await page.mouse.move(thirdBox.x + thirdBox.width * 0.48, thirdBox.y + 16);
await page.mouse.down();
await page.mouse.up();
await page.waitForTimeout(170);
await page.screenshot({
  path: "/private/tmp/identity-magic-buttons-click.png",
  clip,
});
await page.waitForTimeout(850);

const result = {
  hoverState,
  arrowHoverState,
  activeAfterClick: await page.evaluate(
    () =>
      document.querySelector(
        '.identity-manifesto[aria-hidden="false"] .identity-title',
      )?.innerText,
  ),
  consoleErrors,
};
console.log(JSON.stringify(result, null, 2));
await browser.close();
