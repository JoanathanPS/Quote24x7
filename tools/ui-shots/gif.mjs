// Records the Trace moment on the live quote page as an animated GIF.
const { chromium } = await import("playwright").catch(() => import("playwright-core"));
import sharp from "sharp";

const W = 1100, H = 620;
const QUOTE = process.env.QUOTE || "qt_1792566215239";
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, headless: true });
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: "no-preference" });
await ctx.addInitScript(() => {
  localStorage.setItem("theme", "light");
  // The app scrolls an inner container, not the window, so scroll the section itself
  // into view the instant it mounts, before its animation has started.
  new MutationObserver((_, obs) => {
    const el = document.querySelector('section[aria-labelledby="trace-h"]');
    if (el) {
      el.scrollIntoView({ block: "start" });
      obs.disconnect();
    }
  }).observe(document, { childList: true, subtree: true });
});
const p = await ctx.newPage();
await p.goto((process.env.BASE || "http://localhost:3100") + `/quotes/${QUOTE}`, { waitUntil: "commit" });
await p.waitForSelector("#trace-h", { timeout: 30000 });

const frames = [];
const t0 = Date.now();
while (Date.now() - t0 < 2600) frames.push(await p.screenshot({ type: "png" }));
await b.close();

// Join the frames into a real animation (one page per frame), holding the last one.
const w = 880, h = Math.round(H * w / W);
const step = Math.round(2600 / frames.length);
const resized = await Promise.all(frames.map((f) => sharp(f).resize(w, h).png().toBuffer()));
await sharp(resized, { join: { animated: true } })
  .gif({ delay: frames.map((_, i) => (i === frames.length - 1 ? 2200 : step)), loop: 0, effort: 7 })
  .toFile(process.argv[2]);
const meta = await sharp(process.argv[2], { pages: -1 }).metadata();
console.log("gif ok", w, h, "captured", frames.length, "frames in file", meta.pages);
