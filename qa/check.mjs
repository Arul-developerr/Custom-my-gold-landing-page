import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 350));
});
await p.goto("http://localhost:5173");
await p.waitForSelector("canvas");
await p.mouse.move(780, 320);
for (const [width, height] of [
  [1280, 720],
  [390, 844],
]) {
  await p.setViewportSize({ width, height });
  await p.waitForTimeout(1050);
  for (const i of [0, 1, 2, 3]) {
    await p.evaluate((i) => window.scrollTo(0, innerHeight * i), i);
    await p.waitForTimeout(380);
    await p.screenshot({ path: "qa/" + width + "-" + i + ".jpg", quality: 90 });
  }
}
await b.close();
