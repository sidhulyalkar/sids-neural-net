/**
 * Captures each playable game's title screen from its bundled runtime for the arcade cavern's
 * game displays. Writes public/world/arcade-cavern/games/<slug>-screen.jpg (1280 wide) and
 * <slug>-screen-m.jpg (640 wide), cropped to the game canvas (letterbox bars removed).
 *   PLAYWRIGHT_MODULE_ROOT=… WORLD_BASE_URL=http://127.0.0.1:3000 node scripts/render-arcade-game-screens.mjs
 */
import path from "node:path";
import {createRequire} from "node:module";

const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error("PLAYWRIGHT_MODULE_ROOT required");
const {chromium} = createRequire(path.join(root, "package.json"))("playwright");
const sharp = createRequire(import.meta.url)("sharp");
const base = (process.env.WORLD_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/world\/?$/, "").replace(/\/$/, "");
const out = path.resolve("public/world/arcade-cavern/games");
const browser = await chromium.launch({
  headless: true, executablePath: process.env.WORLD_CHROMIUM_PATH,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  for (const slug of ["stretchicorn", "unirico", "unicorn-stampede"]) {
    const page = await browser.newPage({viewport: {width: 1280, height: 720}});
    await page.goto(`${base}/game-runtimes/${slug}/index.html`, {waitUntil: "load"});
    await page.waitForTimeout(2500);
    const png = await page.screenshot();
    // Trim letterbox bars: columns/rows that are almost entirely the bar colour (sampled at the edge).
    const {data, info} = await sharp(png).raw().toBuffer({resolveWithObject: true});
    const px = (x, y) => {const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]];};
    const bar = px(12, info.height >> 1);
    const near = (c) => Math.abs(c[0] - bar[0]) + Math.abs(c[1] - bar[1]) + Math.abs(c[2] - bar[2]) < 24;
    const share = (n, at) => {let k = 0, m = 0; for (let i = 0; i < n; i += 4, m++) if (near(at(i))) k++; return k / m;};
    const colBar = (x) => share(info.height, (y) => px(x, y)) > .7;
    const rowBar = (y) => share(info.width, (x) => px(x, y)) > .9;
    let l = 0, r = info.width - 1, t = 0, b = info.height - 1;
    while (l < r && (l < 3 || colBar(l))) l++;
    while (r > l && (r > info.width - 4 || colBar(r))) r--;
    while (t < b && rowBar(t)) t++;
    while (b > t && rowBar(b)) b--;
    const crop = {left: l, top: t, width: r - l + 1, height: b - t + 1};
    await sharp(png).extract(crop).resize({width: 1280}).jpeg({quality: 86, mozjpeg: true})
      .toFile(path.join(out, `${slug}-screen.jpg`));
    await sharp(png).extract(crop).resize({width: 640}).jpeg({quality: 82, mozjpeg: true})
      .toFile(path.join(out, `${slug}-screen-m.jpg`));
    console.log(slug, JSON.stringify(crop));
    await page.close();
  }
} finally {
  await browser.close();
}
