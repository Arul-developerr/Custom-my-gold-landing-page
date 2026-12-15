import sharp from "sharp";
await sharp("assets/gold-emblem.png")
  .resize(512)
  .webp({quality: 96, alphaQuality: 100})
  .toFile("public/gold-emblem.webp");
for (const [i, [left, top, width, height]] of [
  [56, 45, 508, 504],
  [676, 44, 511, 509],
  [34, 15, 550, 541],
  [658, 15, 551, 543],
  [38, 633, 542, 548],
  [653, 631, 553, 550],
  [673, 667, 517, 520],
].entries()) {
  await sharp(i < 2 || i === 6 ? "assets/products.png" : "assets/designs.png")
    .extract({ left, top, width, height })
    .resize(540, 540, { fit: "fill" })
    .removeAlpha()
    .webp({ quality: 96 })
    .toFile("public/" + i + ".webp");
}
for (const [name, left, top, width, height] of [

  ["cloth", 1340, 350, 300, 300],
  ["bar", 39, 686, 562, 546],
]) {
  await sharp("assets/" + (name === "bar" ? "products" : "hero") + ".png")
    .extract({ left, top, width, height })
    .webp({ quality: 96 })
    .toFile("public/" + name + ".webp");
}
const { data, info } = await sharp("public/cloth.webp")
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const blur = await sharp("public/cloth.webp")
  .greyscale()
  .blur(4)
  .raw()
  .toBuffer();
await sharp(
  data.map((v, i) => Math.max(0, Math.min(255, 128 + (v - blur[i]) * 2))),
  { raw: info },
)
  .webp({ quality: 95 })
  .toFile("public/grain.webp");


