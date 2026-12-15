import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.setDefaultTimeout(5000);
let errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const wait = (n) => p.waitForTimeout(n);
const btn = (name) => p.getByRole("button", { name, exact: true }).click();
await p.goto("http://localhost:4173");
await p.waitForSelector("canvas");
await wait(1180);
await p.screenshot({ path: "qa/hero.jpg", quality: 96 });
await wait(1490);
console.log("autoplay", await p.locator(".controls p").innerText());
await btn("Pause");
await btn("Previous coin");
await wait(1000);
await btn("Our work");
await wait(1200);
await btn("Family Portrait");
await p.locator(".product:not([inert]) .inspect").click();
await btn("Zoom in");
await btn("Rotate");
await wait(800);
await btn("Close");
await wait(650);
await btn("Personalise your coin");
await wait(1050);
await p.screenshot({ path: "qa/enquiry.jpg" });
await p.fill("[name=details]", "Karthik & Divya, 12 December");
await btn("Preview on reverse");
await wait(900);
await p.screenshot({ path: "qa/preview.jpg" });
assert.equal(await p.locator("select").inputValue(), "Personalised Gold Coins");
await p.fill("[name=name]", "Local Test");
await p.fill("[name=phone]", "1234567890");
await p.fill("[name=email]", "test@example.com");
await btn("Send enquiry");
await p.waitForSelector("text=Delivery is unavailable.", { state: "visible" });
await btn("Our work");
await wait(1050);
assert.equal(await p.evaluate(() => scrollY), 720);
await btn("Wedding Portrait");
const frames = [];
for (let i = 0; i <= 20; i++) {
  await p.evaluate((i) => scrollTo(0, (i * innerHeight) / 4), i);
  await wait(220);
  frames.push({
    input: await sharp(await p.screenshot())
      .resize(320, 180)
      .png()
      .toBuffer(),
    left: (i % 4) * 320,
    top: Math.floor(i / 4) * 180,
  });
}
await sharp({
  create: { width: 1280, height: 1080, channels: 3, background: "black" },
})
  .composite(frames)
  .jpeg()
  .toFile("qa/sequence.jpg");
await p.emulateMedia({ reducedMotion: "reduce" });
for (const [width, height] of [
  [320, 568],
  [360, 740],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
]) {
  await p.setViewportSize({ width, height });
  await wait(310);
  for (let i = 5; i >= 0; i--) {
    await p.evaluate((i) => scrollTo(0, i * innerHeight), i);
    await wait(150);
    const issues = await p.evaluate((i) => {
      const panel = document.querySelectorAll(".copy")[i];
      const outside = [...panel.querySelectorAll("button,h1,h2,p,em")].filter(
        (el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left < -0.5 ||
            r.right > innerWidth + 1 ||
            r.top < 0 ||
            r.bottom > innerHeight + 1
          );
        },
      );
      return [panel.inert, ...outside.map((el) => el.textContent)];
    }, i);
    if (issues.length > 1 || issues[0]) console.log(width, i, issues);
  }
  console.log(width, "checked");
}
console.log("errors", errors);
await b.close();

