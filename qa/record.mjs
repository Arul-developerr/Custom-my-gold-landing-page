import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
await p.goto("http://localhost:4173");
await p.getByRole("button", { name: "Pause" }).click();
await p.waitForTimeout(1100);
const encoder = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    "24",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "17",
    "-movflags",
    "faststart",
    process.argv.includes("--closing") ? "qa/closing.mp4" : "qa/scroll.mp4",
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);
for (let i = process.argv.includes("--closing") ? 144 : 0; i <= 240; i++) {
  await p.evaluate(async (i) => {
    scrollTo(0, (innerHeight * i) / 48);
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  }, i);
  const frame = await p.screenshot({ type: "jpeg", quality: 93 });
  for (let j = 0; j < (i % 48 === 0 ? 24 : 1); j++)
    if (!encoder.stdin.write(frame)) await once(encoder.stdin, "drain");
}
encoder.stdin.end();
await once(encoder, "exit");
await browser.close();
