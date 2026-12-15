import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage();
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.goto("http://localhost:4173");
await p.waitForSelector("canvas");
const wait = (t) => p.waitForTimeout(t);
for (const [width, height] of [
  [1280, 720],
  [390, 844],
  [320, 568],
  [360, 740],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]) {
  await p.setViewportSize({ width, height });
  await wait(450);
  for (const i of [4, 5]) {
    await p.evaluate((i) => scrollTo(0, innerHeight * i), i);
    await wait(350);
    const issues = await p.evaluate((i) => {
      const section = document.querySelectorAll(".copy")[i];
      return [
        section.inert,
        ...[...section.querySelectorAll("h2,small,p,button,dd")]
          .filter((el) => {
            let r = el.getBoundingClientRect();
            return (
              r.right > innerWidth + 1 ||
              r.left < 0 ||
              r.bottom > innerHeight + 1 ||
              r.top < 0
            );
          })
          .map((el) => el.innerText),
      ];
    }, i);
    console.log(width, i, issues);
    if ([1280, 390, 320, 768].includes(width))
      await p.screenshot({
        path: "qa/" + width + "-" + i + ".jpg",
        quality: 94,
      });
    if (i === 4 && [1280, 390].includes(width)) {
      for (const [name, cat] of [
        ["Business enquiry", "Business / Bulk Enquiry"],
        ["Customise your gold", "Personalised Gold Coins"],
      ]) {
        await p.getByRole("button", { name, exact: true }).click();
        await wait(970);
        assert.equal(await p.locator("select").inputValue(), cat);
        await p.locator("nav button").first().click();
        await wait(1000);
        assert.equal(await p.evaluate(() => scrollY), height * 4);
      }
    }
  }
  if (width === 390) await p.emulateMedia({ reducedMotion: "reduce" });
}
await p.getByText("Back to top").click();
await wait(300);
assert.equal(await p.evaluate(() => scrollY), 0);
assert.deepEqual(errors, []);
console.log("passed");
await b.close();
