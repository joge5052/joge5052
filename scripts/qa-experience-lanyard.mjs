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
const pageErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => pageErrors.push(error.message));

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.evaluate(() => {
  document.documentElement.style.scrollBehavior = "auto";
  const section = document.getElementById("experience");
  if (section) window.scrollTo(0, section.offsetTop);
});
await page.waitForTimeout(2600);

const metrics = await page.evaluate(() => {
  const section = document.getElementById("experience");
  const kicker = section?.querySelector(".section-kicker");
  const brandTagline = document.querySelector(".brand-tagline");
  const indexLabel = section?.querySelector(".profile-index");
  const indexEnglish = section?.querySelector(".profile-index-en");
  const logo = document.querySelector(".brand-wordmark");
  const groupType = section?.querySelector(".experience-type");
  const groupRoute = section?.querySelector(".experience-route");
  const consumerSummary = section?.querySelector(".experience-summary");
  const consumerImages = [
    ...(section?.querySelectorAll(".experience-gallery img") || []),
  ];
  const experienceGalleryCaption = section?.querySelector(
    ".experience-gallery figcaption",
  );
  const heroIntro = document.querySelector(".identity-fixed-intro");
  const heroChineseIntro = document.querySelector(".identity-intro-cn");
  const heroIdentityName = document.querySelector(".identity-name");
  const heroIdentityBadge = document.querySelector(".identity-badge");
  const canvas = section?.querySelector("canvas.lanyard-canvas");
  const rect = canvas?.getBoundingClientRect();
  const kickerRect = kicker?.getBoundingClientRect();
  const groups = [...(section?.querySelectorAll(".experience-group") || [])];
  return {
    kicker: kicker?.textContent?.trim(),
    kickerFontSize: kicker ? getComputedStyle(kicker).fontSize : null,
    brandTaglineFontSize: brandTagline
      ? getComputedStyle(brandTagline).fontSize
      : null,
    experienceLayout: {
      kickerTop: kickerRect ? Math.round(kickerRect.top) : null,
      canvasTop: rect ? Math.round(rect.top) : null,
      kickerToCanvas: rect && kickerRect
        ? Math.round(rect.top - kickerRect.bottom)
        : null,
      groupTops: groups.map((group) => Math.round(group.getBoundingClientRect().top)),
      groupBottoms: groups.map((group) =>
        Math.round(group.getBoundingClientRect().bottom),
      ),
    },
    captionStyle: experienceGalleryCaption
      ? {
          fontFamily: getComputedStyle(experienceGalleryCaption).fontFamily,
          fontSize: getComputedStyle(experienceGalleryCaption).fontSize,
          fontWeight: getComputedStyle(experienceGalleryCaption).fontWeight,
        }
      : null,
    summaryStyle: consumerSummary
      ? {
          color: getComputedStyle(consumerSummary).color,
          fontFamily: getComputedStyle(consumerSummary).fontFamily,
          fontSize: getComputedStyle(consumerSummary).fontSize,
          fontWeight: getComputedStyle(consumerSummary).fontWeight,
          lineHeight: getComputedStyle(consumerSummary).lineHeight,
        }
      : null,
    heroIntroStyle: heroIntro
      ? {
          color: getComputedStyle(heroIntro).color,
          fontFamily: getComputedStyle(heroChineseIntro).fontFamily,
          fontSize: getComputedStyle(heroChineseIntro).fontSize,
          fontWeight: getComputedStyle(heroChineseIntro).fontWeight,
          lineHeight: getComputedStyle(heroChineseIntro).lineHeight,
        }
      : null,
    indexLabelStyle: indexLabel
      ? {
          fontFamily: getComputedStyle(indexLabel).fontFamily,
          fontSize: getComputedStyle(indexLabel).fontSize,
        }
      : null,
    indexEnglishStyle: indexEnglish
      ? {
          fontFamily: getComputedStyle(indexEnglish).fontFamily,
          fontSize: getComputedStyle(indexEnglish).fontSize,
          fontWeight: getComputedStyle(indexEnglish).fontWeight,
          color: getComputedStyle(indexEnglish).color,
        }
      : null,
    logoStyle: logo
      ? {
          fontFamily: getComputedStyle(logo).fontFamily,
          fontWeight: getComputedStyle(logo).fontWeight,
        }
      : null,
    groupTypeStyle: groupType
      ? {
          fontFamily: getComputedStyle(groupType).fontFamily,
          fontSize: getComputedStyle(groupType).fontSize,
        }
      : null,
    consumerGroup: {
      type: groupType?.textContent?.trim(),
      route: groupRoute?.textContent?.trim(),
      typeStyle: groupType
        ? {
            fontFamily: getComputedStyle(groupType).fontFamily,
            fontSize: getComputedStyle(groupType).fontSize,
            fontWeight: getComputedStyle(groupType).fontWeight,
          }
        : null,
      routeStyle: groupRoute
        ? {
            fontFamily: getComputedStyle(groupRoute).fontFamily,
            fontSize: getComputedStyle(groupRoute).fontSize,
            padding: getComputedStyle(groupRoute).padding,
            background: getComputedStyle(groupRoute).backgroundColor,
          }
        : null,
      heroNameStyle: heroIdentityName
        ? {
            fontFamily: getComputedStyle(heroIdentityName).fontFamily,
            fontSize: getComputedStyle(heroIdentityName).fontSize,
            fontWeight: getComputedStyle(heroIdentityName).fontWeight,
          }
        : null,
      heroBadgeStyle: heroIdentityBadge
        ? {
            fontFamily: getComputedStyle(heroIdentityBadge).fontFamily,
            fontSize: getComputedStyle(heroIdentityBadge).fontSize,
            padding: getComputedStyle(heroIdentityBadge).padding,
            background: getComputedStyle(heroIdentityBadge).backgroundColor,
          }
        : null,
      summary: consumerSummary?.textContent?.trim(),
      groupCount: section?.querySelectorAll(".experience-group").length,
      removedRoles: section?.querySelectorAll(".role-list, .role").length,
      qrCaption: section
        ?.querySelector(".expo-qr figcaption")
        ?.textContent?.trim(),
      images: consumerImages.map((image) => ({
        src: image.getAttribute("src"),
        complete: image.complete,
        natural: [image.naturalWidth, image.naturalHeight],
      })),
    },
    removedHeadingCount: section?.querySelectorAll(".section-heading h2").length,
    removedIntroCount: section?.querySelectorAll(".section-intro").length,
    canvas: rect
      ? {
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        }
      : null,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
});

await page.screenshot({
  path: "/private/tmp/lanyard-experience-desktop.png",
  fullPage: false,
});
await page.locator(".profile-photo-wrap--lanyard").screenshot({
  path: "/private/tmp/lanyard-card-desktop.png",
});

const canvas = page.locator("canvas.lanyard-canvas");
const canvasBox = await canvas.boundingBox();
const cardPoint = {
  x: canvasBox.x + canvasBox.width * 0.5,
  y: canvasBox.y + canvasBox.height * 0.58,
};
await page.mouse.move(cardPoint.x, cardPoint.y);
await page.waitForTimeout(140);
metrics.lanyardCursor = await canvas.evaluate(
  (element) => element.style.cursor,
);
await page.mouse.down();
await page.mouse.move(cardPoint.x + 112, cardPoint.y - 26, { steps: 10 });
await page.waitForTimeout(180);
metrics.lanyardDraggingCursor = await canvas.evaluate(
  (element) => element.style.cursor,
);
await page.mouse.up();
await page.waitForTimeout(500);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
await page.evaluate(() => {
  const section = document.getElementById("experience");
  if (section) window.scrollTo(0, section.offsetTop);
});
await page.waitForTimeout(1800);
await page.screenshot({
  path: "/private/tmp/lanyard-experience-mobile.png",
  fullPage: false,
});
await page.evaluate(() => {
  const group = document.querySelector(".experience-group--consumer");
  if (group) window.scrollTo(0, group.getBoundingClientRect().top + window.scrollY - 92);
});
await page.waitForTimeout(300);
await page.screenshot({
  path: "/private/tmp/consumer-retail-mobile.png",
  fullPage: false,
});

metrics.mobileOverflow =
  (await page.evaluate(() => document.documentElement.scrollWidth)) - 390;
metrics.consoleErrors = consoleErrors;
metrics.pageErrors = pageErrors;

await writeFile(
  "/private/tmp/lanyard-experience-metrics.json",
  JSON.stringify(metrics, null, 2),
);
console.log(JSON.stringify(metrics, null, 2));
await browser.close();
