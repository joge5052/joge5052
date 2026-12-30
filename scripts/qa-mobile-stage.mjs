const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);

const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
});
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const results = [];
for (const id of ["marketing", "creator", "builder", "explorer"]) {
  if (id !== "marketing") {
    await page.locator(".identity-arrows button").last().click();
    await page.waitForTimeout(900);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(120);
  }
  await page.screenshot({ path: `/private/tmp/stage-mobile-${id}.png` });
  results.push(
    await page.evaluate(() => ({
      identity: document.querySelector(
        ".identity-manifesto.is-active .identity-title",
      )?.innerText,
      viewport: [innerWidth, innerHeight],
      documentWidth: document.documentElement.scrollWidth,
      slots: [...document.querySelectorAll(".identity-figure")].map(
        (figure) => figure.dataset.slot,
      ),
    })),
  );
}
await page.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  const contact = document.getElementById("contact");
  if (contact) window.scrollTo(0, contact.offsetTop);
  window.dispatchEvent(new Event("scroll"));
});
await page.waitForTimeout(360);
await page.screenshot({ path: "/private/tmp/fixed-nav-mobile-contact.png" });
results.push(
  await page.evaluate(() => {
    const header = document.querySelector(".site-header");
    const rect = header.getBoundingClientRect();
    return {
      mobileFixedHeader: {
        className: header.className,
        top: Math.round(rect.top),
        height: Math.round(rect.height),
        position: getComputedStyle(header).position,
        documentWidth: document.documentElement.scrollWidth,
      },
    };
  }),
);
console.log(JSON.stringify(results, null, 2));
await browser.close();
