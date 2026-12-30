import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const assetsDir = path.join(root, "public", "assets");
const chromePath =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);

await mkdir(assetsDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
});

const page = await browser.newPage({
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
});

const heroMarkup = `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; overflow: hidden; background: #080b0b; }
      canvas { display: block; width: 100vw; height: 100vh; }
    </style>
  </head>
  <body>
    <canvas id="hero" width="1600" height="900"></canvas>
    <script>
      const canvas = document.querySelector("#hero");
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;
      const TAU = Math.PI * 2;
      let noiseSeed = 0;

      function hash(x, y) {
        const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
        return s - Math.floor(s);
      }

      function drawHero(time) {
        const t = time / 10000;
        ctx.clearRect(0, 0, W, H);

        const base = ctx.createRadialGradient(W * 0.7, H * 0.42, 40, W * 0.56, H * 0.5, W * 0.82);
        base.addColorStop(0, "rgba(91,120,107,.58)");
        base.addColorStop(0.32, "rgba(45,65,57,.38)");
        base.addColorStop(0.68, "rgba(18,26,23,.24)");
        base.addColorStop(1, "rgba(6,9,8,0)");
        ctx.fillStyle = "#070a09";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.translate(W * 0.67, H * 0.45);
        ctx.rotate(-0.18);
        for (let ring = 0; ring < 18; ring += 1) {
          const radius = 130 + ring * 38;
          ctx.beginPath();
          for (let i = 0; i <= 140; i += 1) {
            const angle = (i / 140) * TAU;
            const wobble =
              Math.sin(angle * (3 + (ring % 3)) + t * TAU + ring * 0.34) *
              (10 + ring * 1.2) +
              Math.sin(angle * 7 - t * TAU * 2 + ring) * 3;
            const rx = radius * 1.65 + wobble;
            const ry = radius * 0.72 + wobble * 0.55;
            const x = Math.cos(angle) * rx;
            const y = Math.sin(angle) * ry;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle = "rgba(174,195,183," + (0.065 + ring * 0.0035) + ")";
          ctx.lineWidth = ring % 5 === 0 ? 1.1 : 0.55;
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (let i = 0; i < 9; i += 1) {
          const y = H * (0.25 + i * 0.066);
          const gradient = ctx.createLinearGradient(0, 0, W, 0);
          gradient.addColorStop(0, "rgba(155,173,175,0)");
          gradient.addColorStop(0.45, "rgba(181,197,188,.09)");
          gradient.addColorStop(0.75, "rgba(197,186,161,.17)");
          gradient.addColorStop(1, "rgba(197,186,161,0)");
          ctx.beginPath();
          for (let x = -20; x <= W + 20; x += 12) {
            const offset =
              Math.sin(x * 0.0038 + t * TAU + i * 0.65) * (10 + i * 1.8) +
              Math.sin(x * 0.009 - t * TAU * 2 + i) * 2;
            if (x === -20) ctx.moveTo(x, y + offset);
            else ctx.lineTo(x, y + offset);
          }
          ctx.strokeStyle = gradient;
          ctx.lineWidth = i === 4 ? 1.25 : 0.6;
          ctx.stroke();
        }
        ctx.restore();

        const light = ctx.createRadialGradient(W * 0.78, H * 0.36, 0, W * 0.78, H * 0.36, 280);
        light.addColorStop(0, "rgba(197,186,161,.2)");
        light.addColorStop(1, "rgba(197,186,161,0)");
        ctx.fillStyle = light;
        ctx.fillRect(W * 0.55, 0, W * 0.45, H);

        ctx.save();
        ctx.globalAlpha = 0.12;
        for (let y = 0; y < H; y += 5) {
          ctx.fillStyle = y % 10 === 0 ? "#d2dbd5" : "#000000";
          ctx.fillRect(0, y, W, 1);
        }
        ctx.restore();
      }

      window.drawHero = drawHero;
      drawHero(0);
    </script>
  </body>
</html>`;

const aigcMarkup = `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; overflow: hidden; background: #080b0b; }
      canvas { display: block; width: 100vw; height: 100vh; }
    </style>
  </head>
  <body>
    <canvas id="signal" width="1400" height="900"></canvas>
    <script>
      const canvas = document.querySelector("#signal");
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;
      const TAU = Math.PI * 2;

      function drawAigc(time) {
        const t = time / 8000;
        ctx.clearRect(0, 0, W, H);
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#070a09");
        bg.addColorStop(0.52, "#111a17");
        bg.addColorStop(1, "#080b0b");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "rgba(214,225,218,.045)";
        ctx.lineWidth = 1;
        for (let x = 60; x < W; x += 70) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 40; y < H; y += 70) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        const cards = [
          [100, 110, 390, 250],
          [530, 170, 400, 350],
          [970, 90, 340, 230],
          [1010, 370, 300, 300],
        ];
        cards.forEach(([x, y, w, h], i) => {
          const shift = Math.sin(t * TAU + i * 0.8) * 8;
          ctx.fillStyle = "rgba(20,29,26,.7)";
          ctx.strokeStyle = "rgba(214,225,218,.1)";
          ctx.lineWidth = 1;
          ctx.fillRect(x, y + shift, w, h);
          ctx.strokeRect(x, y + shift, w, h);
          ctx.fillStyle = "rgba(226,222,211,.16)";
          ctx.fillRect(x + 24, y + 26 + shift, w * 0.38, 7);
          ctx.fillStyle = "rgba(145,166,149,.12)";
          ctx.fillRect(x + 24, y + 54 + shift, w - 48, h - 84);
        });

        ctx.save();
        ctx.beginPath();
        ctx.rect(530, 170, 400, 350);
        ctx.clip();
        for (let line = 0; line < 9; line += 1) {
          ctx.beginPath();
          for (let x = 530; x < 930; x += 5) {
            const y =
              350 +
              line * 19 +
              Math.sin(x * 0.025 + t * TAU + line * 0.9) * (16 + line * 2) +
              Math.sin(x * 0.007 - t * TAU * 2) * 12;
            if (x === 530) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = "rgba(" + (line % 2 ? "197,186,161" : "159,184,171") + ",.34)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();

        const glow = ctx.createRadialGradient(850, 470, 20, 850, 470, 430);
        glow.addColorStop(0, "rgba(112,140,127,.18)");
        glow.addColorStop(1, "rgba(112,140,127,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        const image = ctx.getImageData(0, 0, W, H);
        const data = image.data;
        for (let i = 0; i < data.length; i += 20) {
          const noise = (Math.sin((i + time * 0.001) * 1.913) * 43758.5453 % 1) * 5;
          data[i] += noise;
          data[i + 1] += noise;
          data[i + 2] += noise;
        }
        ctx.putImageData(image, 0, 0);
      }

      window.drawAigc = drawAigc;
      drawAigc(0);
    </script>
  </body>
</html>`;

async function recordCanvas(markup, drawFunction, outputName, duration, bitrate) {
  await page.setContent(markup, { waitUntil: "load" });
  const base64 = await page.evaluate(
    async ({ functionName, duration, bitrate }) => {
      const canvas = document.querySelector("canvas");
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const chunks = [];
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: bitrate,
      });
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      const stopped = new Promise((resolve) => {
        recorder.onstop = resolve;
      });
      const draw = window[functionName];
      const start = performance.now();
      recorder.start(250);

      await new Promise((resolve) => {
        function frame(now) {
          const elapsed = now - start;
          draw(elapsed);
          if (elapsed >= duration) {
            resolve();
            return;
          }
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });

      recorder.stop();
      await stopped;
      const blob = new Blob(chunks, { type: mimeType });
      const buffer = await blob.arrayBuffer();
      let binary = "";
      const bytes = new Uint8Array(buffer);
      const chunkSize = 0x8000;
      for (let index = 0; index < bytes.length; index += chunkSize) {
        binary += String.fromCharCode.apply(
          null,
          bytes.subarray(index, index + chunkSize),
        );
      }
      return btoa(binary);
    },
    {
      functionName: drawFunction,
      duration,
      bitrate,
    },
  );

  await writeFile(
    path.join(assetsDir, outputName),
    Buffer.from(base64, "base64"),
  );
}

await recordCanvas(heroMarkup, "drawHero", "hero-loop.webm", 10000, 3_600_000);
await page.setContent(heroMarkup, { waitUntil: "load" });
await page.evaluate(() => window.drawHero(3200));
await page.waitForTimeout(120);
await page.screenshot({
  path: path.join(assetsDir, "hero-poster.jpg"),
  type: "jpeg",
  quality: 82,
});
await browser.close();
console.log("Generated hero-loop.webm and hero-poster.jpg");
