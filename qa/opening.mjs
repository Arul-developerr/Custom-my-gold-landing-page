import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1088, height: 612 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 400));
});
await p.addInitScript(() => {
  window.frameTime = 500;
});
await p.route("**/assets/index-*.js", async (route) => {
  const response = await route.fetch();
  const code = await response.text();
  const ix = code.indexOf(
    ".progress*5,",
    code.lastIndexOf("preview:" + String.fromCharCode(96, 96)),
  );
  if (ix < 0) throw Error("Timeline unavailable");
  await route.fulfill({
    response,
    body:
      code.slice(0, ix) +
      code.slice(ix).replaceAll("performance.now()", "window.frameTime"),
  });
});
await p.goto("http://localhost:4173/");
await p.waitForSelector("canvas");
await p.waitForTimeout(800);
const encoder = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    "30",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "16",
    "-movflags",
    "faststart",
    "qa/opening.mp4",
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);
for (let i = 0; i < 78; i++) {
  await p.evaluate(async (i) => {
    window.frameTime = 500 + (1000 * i) / 30;
    for (const a of document.getAnimations()) {
      if (a.animationName) {
        a.pause();
        a.currentTime = (i * 1000) / 30;
      }
    }
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  }, i);
  const frame = await p.screenshot({ type: "jpeg", quality: 95 });
  if (!encoder.stdin.write(frame)) await once(encoder.stdin, "drain");
}
encoder.stdin.end();
await once(encoder, "exit");
await b.close();
