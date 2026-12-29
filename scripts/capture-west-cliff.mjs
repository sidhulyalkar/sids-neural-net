import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";

/**
 * Fixed review shots of the west cliff, for comparing rock rendering changes:
 * the cliff top at the Listening Room cairn (camera over the sea), then three
 * moments of the vine swing (wide, mid-arc, at the mouth). Writes to WORLD_AUDIT_DIR.
 */
const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error("PLAYWRIGHT_MODULE_ROOT required");
const {chromium} = createRequire(path.join(root, "package.json"))("playwright");
const base = (process.env.WORLD_BASE_URL ?? "http://127.0.0.1:3000/world").replace(/\/$/, "");
const out = process.env.WORLD_AUDIT_DIR ?? "artifacts/world/west-cliff";
const id = process.env.BUNKER ?? "listening-room";
fs.mkdirSync(out, {recursive: true});
const browser = await chromium.launch({headless: true, executablePath: process.env.WORLD_CHROMIUM_PATH,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]});
try {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  await page.goto(base + "?bunker=" + id, {waitUntil: "domcontentloaded"});
  await page.waitForFunction((k) => document.querySelector("canvas")?.dataset.bunkerDiscovery === "bunker:" + k, id, {timeout: 120000});
  await page.waitForTimeout(1500);
  await page.screenshot({path: path.join(out, `${id}-a-cliff-top.png`)});
  await page.locator("button", {hasText: "swing down"}).first().click();
  for (const [t, name] of [[.22, "b-over-the-lip"], [.5, "c-mid-face"], [.8, "d-at-mouth"]]) {
    await page.waitForFunction((v) => Number(document.querySelector("canvas")?.dataset.bunkerProgress) >= v, t, {timeout: 30000});
    await page.screenshot({path: path.join(out, `${id}-${name}.png`)});
  }
  console.log("CLIFF SHOTS", out);
} finally {
  await browser.close();
}
