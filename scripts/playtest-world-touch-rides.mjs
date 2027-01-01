import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_MODULE_ROOT, 'package.json'))('playwright');
const out = process.env.WORLD_AUDIT_DIR || 'artifacts/touch-rides';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.WORLD_BROWSER_EXECUTABLE,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1,
});
page.setDefaultTimeout(90000);
const report = { steps: [], errors: [] };
page.on('pageerror', (e) => report.errors.push(e.message));
const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const tap = (name) => button(name).tap();
const wait = (phase) =>
  page.waitForFunction((p) => document.querySelector('canvas')?.dataset.skimPhase === p, phase);
const move = page.locator('button[data-axis="movement"]');
async function snap(id) {
  const state = await page
    .locator('canvas')
    .evaluate((c) => ({
      speed: c.dataset.speed,
      phase: c.dataset.skimPhase,
      edge: c.dataset.skimEdge,
      position: c.dataset.player,
    }));
  console.log(id, state);
  report.steps.push({ id, ...state });
  await page.screenshot({ path: path.join(out, id + '.png') });
}
async function apart(a, b) {
  const [x, y] = await Promise.all([a.boundingBox(), b.boundingBox()]);
  assert.ok(
    x && y && (x.x + x.width <= y.x || y.x + y.width <= x.x || x.y + x.height <= y.y || y.y + y.height <= x.y),
    JSON.stringify({ x, y }),
  );
}
try {
  const base = process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000';
  await page.goto(new URL('/world?wildlens=1', base).href, { waitUntil: 'domcontentloaded' });
  await tap('Explore world');
  await move.waitFor({ state: 'visible' });
  await apart(
    page.getByRole('navigation', { name: 'World movement and sports' }),
    page.locator('[data-world-location]'),
  );
  await snap('spawn');
  await tap('Camera');
  await button('Close WildLens camera').waitFor();
  assert.equal(await button('Open navigation menu').isVisible(), false);
  await snap('viewfinder');
  await tap('Close WildLens camera');
  await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Camera');
  await tap('Open navigation menu');
  await tap(/North shore Skimboarding/);
  const pickup = button(/Pick up aqua skimboard/);
  await pickup.waitFor();
  await apart(pickup, button('Camera'));
  await pickup.tap();
  await wait('ready');
  await apart(move, page.getByRole('complementary', { name: 'North shore skimboarding heat' }));
  await snap('carry');
  const box = await move.boundingBox();
  const session = await page.context().newCDPSession(page);
  const send = (type, x = 0, y = 0) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd'
          ? []
          : [{ id: 1, x: box.x + box.width * (0.5 + x), y: box.y + box.height * (0.5 + y) }],
    });
  const drop = await button(/Drop board/).boundingBox();
  await send('touchStart', 0, -0.46);
  await page.waitForFunction(() => Number(document.querySelector('canvas').dataset.speed) >= 4.2);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [
      { id: 1, x: box.x + box.width * .5, y: box.y + box.height * .04 },
      { id: 2, x: drop.x + drop.width * .5, y: drop.y + drop.height * .5 },
    ],
  });
  await wait('riding');
  await send('touchEnd');
  await send('touchStart', 0.42, 0);
  await page.waitForFunction(() => Number(document.querySelector('canvas').dataset.skimEdge) > 0.2);
  await snap('carve');
  await send('touchEnd');
  await tap('Exit');
  await wait('off');
  await page.waitForFunction(() => document.querySelector('canvas').dataset.mobileMove === '0.00,0.00');
  await snap('exit');
  await tap('Open navigation menu');
  await tap(/Submerged Moss Canyon/);
  const depth = page.getByRole('group', { name: 'Swimming depth controls' });
  await depth.waitFor();
  await page.setViewportSize({ width: 1040, height: 760 });
  await apart(depth, page.getByRole('group', { name: 'WildLens alpine pilot' }));
  await snap('dive');
  await tap('Camera');
  await button('Close WildLens camera').waitFor();
  assert.equal(await depth.isVisible(), false);
  await snap('underwater');
  await tap('Close WildLens camera');
  await depth.waitFor();
  assert.deepEqual(report.errors, []);
  report.passed = true;
} catch (e) {
  report.failure = String(e);
  await page.screenshot({ path: path.join(out, 'failure.png') }).catch(() => {});
  throw e;
} finally {
  await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  await browser.close();
}
