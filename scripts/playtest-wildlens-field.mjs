import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(import.meta.url);
const unregister = require('tsx/cjs/api').register();
const { terrainHeight } = require('../lib/world/model.ts');
unregister();
const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const out = process.env.WORLD_AUDIT_DIR || 'artifacts/wildlens-field';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.WORLD_BROWSER_EXECUTABLE,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 860, height: 660 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(180000);
const report = {
  errors: [],
  method: 'Actual island; ordinary menu, pointer, keyboard and shutter only; software WebGL',
};
page.on('pageerror', (e) => report.errors.push(e.message));
const read = () =>
  page.locator('canvas').evaluate((c) => ({
    player: c.dataset.player,
    active: c.dataset.wildlensActive,
    aquatic: c.dataset.aquatic,
    yaw: Number(c.dataset.lensYaw),
    pitch: Number(c.dataset.lensPitch),
    position: c.dataset.lensPosition?.split(',').map(Number),
    drawCalls: c.dataset.drawCalls,
    triangles: c.dataset.triangles,
    frameP95: c.dataset.frameP95,
    renderAuditCalls: c.dataset.renderAuditCalls,
    renderAuditGroups: c.dataset.renderAuditGroups,
  }));
async function aim(yaw, pitch) {
  const current = await read();
  const dx = (current.yaw - yaw) / 0.003,
    dy = (current.pitch - pitch) / 0.003;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 180));
  // Each motion is ordinary pointer input over the unobstructed upper viewfinder.
  for (let i = 0; i < steps; i++) {
    await page.mouse.move(450, 285);
    await page.mouse.down();
    await page.mouse.move(450 + dx / steps, 285 + dy / steps);
    await page.mouse.up();
  }
}
const base = process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000';
const button = (name) => page.getByRole('button', { name, exact: true });
const visits = [
  ['01 Redwood grove A little about me', 'american-black-bear', 'American black bear', 4, 13, 0.65],
  ['09 Joshua basin Granite and desert trails', 'common-raven', 'Common raven', 20, -26, 0.24],
  ['06 Fern falls Follow the water', 'great-egret', 'Great egret', -16, -20, 0.67],
];
report.shots = [];
try {
  await page.goto(base + '/world?wildlens=1&world-render-audit=1', { waitUntil: 'domcontentloaded' });
  await button('Explore world').click();
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.drawCalls) > 0);
  for (const [destination, id, name, tx, tz, offset] of visits) {
    await button('Open navigation menu').click();
    await button(destination).click();
    await page.waitForFunction(
      (id) => document.querySelector('canvas')?.dataset.fieldVisitor === 'field-' + id,
      id,
      { timeout: 30000 },
    );
    await button('Camera').click();
    await page.waitForFunction(() => document.querySelector('canvas')?.dataset.wildlensActive === 'true');
    const {
      position: [x, y, z],
      yaw,
    } = await read();
    console.log(id, x, y, z, yaw);
    const desired = Math.atan2(x - tx, z - tz);
    await aim(
      desired + 2 * Math.PI * Math.round((yaw - desired) / (2 * Math.PI)),
      Math.atan2(terrainHeight(tx, tz) + offset - y, Math.hypot(x - tx, z - tz)),
    );
    const slider = page.getByRole('slider', { name: 'WildLens zoom' });
    if (id === 'common-raven') {
      await slider.focus();
      await page.keyboard.press('End');
    } else {
      await page.getByRole('group', { name: /Camera viewfinder/ }).focus();
      for (let i = 0; i < (id === 'great-egret' ? 4 : 2); i++) await page.keyboard.press('e');
    }
    await button('Take photograph').click();
    await page.getByText(/Photograph saved\./).waitFor();
    const review = page.getByRole('complementary', { name: 'Captured photograph review' });
    const image = review.getByRole('img', { name: 'Your captured island photograph' });
    const data = await image.evaluate(async (img) => {
      await img.decode();
      const blob = await (await fetch(img.src)).blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    });
    await writeFile(out + '/' + id + '.jpg', Buffer.from(data.split(',')[1], 'base64'));
    const shot = { id, pose: await read(), caption: await review.locator('figure p').first().innerText() };
    report.shots.push(shot);
    console.log(id, shot.caption);
    assert.equal(shot.caption, name);
    const link = review.getByRole('link', { name: 'View real-world photograph' });
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), '/photography/wild#' + id);
    await page.screenshot({ path: out + '/' + id + '.png' });
    await button('Continue photographing').click();
    await button('Close WildLens camera').click();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} catch (error) {
  report.failure = String(error);
  await page.screenshot({ path: out + '/failure.png' }).catch(() => {});
  throw error;
} finally {
  await writeFile(out + '/result.json', JSON.stringify(report, null, 2));
  await browser.close();
}
