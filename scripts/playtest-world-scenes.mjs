import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(path.resolve(process.env.PLAYWRIGHT_MODULE_ROOT));
const unregister = require('tsx/cjs/api').register();
const { ACTIVITIES } = require('../lib/world/activities.ts');
unregister();
const out = process.env.WORLD_AUDIT_DIR || 'artifacts/world-scenes';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.WORLD_BROWSER_EXECUTABLE,
  args: ['--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1152, height: 760 }, deviceScaleFactor: 0.5 });
page.setDefaultTimeout(180000);
const report = { scenes: [], errors: [] };
page.on('pageerror', e => report.errors.push(e.message));
const canvas = page.locator('canvas');
const click = async name => {
  const button = page.getByRole('button', { name, exact: true });
  await button.waitFor({ state: 'visible' });
  await button.press('Enter');
};
async function visit(name) {
  await click('Open navigation menu');
  await click(name);
}

// Require fresh frames after each action. The rolling FPS window can still describe the previous scene.
async function scene(id, expected, capture = false) {
  report.pending = id;
  const start = Number(await canvas.getAttribute('data-render-audit-frame'));
  const sample = await page.waitForFunction(({ start, expected }) => {
    const c = document.querySelector('canvas');
    const d = c.dataset;
    if (!(Number(d.renderAuditFrame) >= start + 2) ||
        !Object.entries(expected).every(([key, value]) => d[key] === value)) return false;
    const gl = c.getContext('webgl2');
    return { frame: Number(d.renderAuditFrame), calls: Number(d.renderAuditCalls),
      dryCliffCulled: Number(d.dryCliffCulled), region: d.currentRegion, trees: Number(d.joshuaTrees), player: d.player, groups: d.renderAuditGroups, p95: d.frameP95,
      live: !!gl && !gl.isContextLost(), focused: document.activeElement === c };
  }, { start, expected });
  const state = await sample.jsonValue();
  console.log(id, state.frame, state.calls, state.focused);
  // Current mountain views submit 158–186 calls, with the bike at the high end.
  // Keep the existing hard dive limit independent of land-scene regression ceilings.
  const limit = id === 'dive' ? 100 : state.region === 'mountain' ? 210 : id === 'return' ? 200 : 140;
  report.scenes.push({ id, expected, limit, ...state });
  if (capture) await page.screenshot({ path: path.join(out, id + '.png') });
  assert.ok(state.live && state.focused, id + ' requires a live WebGL canvas with keyboard focus');
  if (id === 'dive') {
    assert.ok(state.dryCliffCulled > 0, 'dry bunker decor still submitted');
    const groups = new Map(JSON.parse(state.groups));
    assert.ok((groups.get('hidden-wooden-shrine') ?? 0) <= 3, 'shrine exceeded three material batches');
  } else assert.equal(state.dryCliffCulled, 0, id + ' did not restore the cliff exterior');
  assert.ok(state.trees >= 15, id + ' lost course trees');
  assert.ok(state.calls > 0 && state.calls < limit, id + ' draw calls: ' + state.calls);
  assert.deepEqual(report.errors, []);
  delete report.pending;
}

async function moveUntil(predicate) {
  await page.keyboard.down('w');
  try { await page.waitForFunction(predicate); }
  finally { await page.keyboard.up('w'); }
}

try {
  const url = new URL('/world?world-render-audit=1', process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000');
  // Exercise the public shortcut without audit flags before the measured tour.
  report.pending = 'homepage';
  await page.goto(url.origin, { waitUntil: 'domcontentloaded' });
  const entry = page.getByRole('link', { name: /Enter Sid.s iLand/i });
  await entry.waitFor({ state: 'visible' });
  const box = await entry.boundingBox();
  assert.ok(box && box.height >= 44 && box.x >= 0 && box.x + box.width <= 1152);
  await entry.focus();
  await page.screenshot({ path: path.join(out, 'homepage.png') });
  await entry.press('Enter');
  await page.waitForURL(url.origin + '/world');
  await page.getByRole('button', { name: 'Explore world', exact: true }).click();
  await click('Scootering (experimental)');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.scooterMounted === 'true');
  await canvas.focus();
  await page.keyboard.down('w');
  try { await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.speed) > .3); }
  finally { await page.keyboard.up('w'); }
  await page.screenshot({ path: path.join(out, 'scooter.png') });
  await click('Trail running');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.scooterMounted === 'false');
  assert.equal(await page.getByLabel('Scooter ride status').count(), 0);
  await click('Skateboarding');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.activity === 'skate');
  await page.screenshot({ path: path.join(out, 'skate-grove.png') });
  report.entry = { shortcut: box, mounted: true, dismounted: true, switchedToSkate: true };
  assert.deepEqual(report.errors, []);
  await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.renderAuditFrame) > 0);
  await click('Explore world');
  await scene('arrival', { aquatic: 'land' });
  // The first frame after travel must publish the material actually used for that frame.
  await canvas.evaluate(c => {
    const observer = new MutationObserver(() => {
      if (c.dataset.skimSurfVisible !== 'true') return;
      c.dataset.firstSurfOpacity = c.dataset.skimWaterOpacity;
      observer.disconnect();
    });
    observer.observe(c, { attributes: true, attributeFilter: ['data-render-audit-frame'] });
  });
  await visit('11 North shore Skimboarding · Shore break');
  await scene('surf', { skimSurfVisible: 'true', shoreLifeVisible: 'true' }, true);
  report.firstSurfOpacity = Number(await canvas.getAttribute('data-first-surf-opacity'));
  console.log('First surf opacity', report.firstSurfOpacity);
  await visit('09 Joshua basin Granite and desert trails');
  await scene('basin', { currentRegion: 'desert', aquatic: 'land' }, true);
  await visit('02 Granite ridge Things I build');
  await scene('ridge', { currentRegion: 'mountain', mountainHalfpipeTriangles: '0' }, true);
  for (const { id, name } of ACTIVITIES) {
    await click(name);
    await scene(id, { activity: id, ...(id === 'ski' ? { snowing: 'true' } : {}) });
  }
  await click('Trail running');
  await visit('04 Wild coast Cold-water coast');
  await scene('shore', { activity: 'run', aquatic: 'land' });
  await page.keyboard.press('Space');
  await moveUntil(() => document.querySelector('canvas').dataset.aquatic === 'surface');
  await scene('snorkel', { aquatic: 'surface', reef: 'true' });
  await click('Dive');
  // Match the west-coast budget pose in playtest-world. Entry is a shallow
  // shelf, so swim until the bottom permits the Deeper action.
  await page.waitForFunction(() => {
    const d = document.querySelector('canvas').dataset;
    return d.aquatic === 'dive' && Number(d.depth) > 0.45;
  });
  report.entry = await canvas.evaluate(c => ({
    depth: Number(c.dataset.depth), calls: Number(c.dataset.underwaterDrawCalls),
    groups: c.dataset.renderAuditGroups,
  }));
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(depth =>
      Number(document.querySelector('canvas').dataset.maxDepth) > depth + 0.45, report.entry.depth);
  } finally { await page.keyboard.up('w'); }
  await click('Deeper');
  await page.waitForFunction(depth => {
    const d = document.querySelector('canvas').dataset;
    return Number(d.depth) > depth + 0.2 && Number(d.underwaterDecorCulled) > 0;
  }, report.entry.depth);
  await scene('dive', { aquatic: 'dive', cameraWater: 'true' }, true);
  await click('Surface');
  await scene('resurface', { aquatic: 'surface' });
  await visit('01 Redwood grove A little about me');
  await scene('return', { currentRegion: 'grove', aquatic: 'land', underwaterDrawCalls: '' }, true);
  assert.equal(await canvas.getAttribute('data-cliff-details'), '0', 'distant cliff dressing leaked into grove');
  const returned = new Map(JSON.parse(report.scenes.at(-1).groups));
  for (const name of returned.keys()) {
    assert.doesNotMatch(name, /^bunker-(ground-detail|worn-path|dapple|butterfly)-/);
  }
  assert.ok(report.firstSurfOpacity > 0 && report.firstSurfOpacity < 0.55, 'stale surf opacity');
} catch (error) {
  report.failure = String(error);
  report.last = await canvas.evaluate(c => ({ ...c.dataset }), null, { timeout: 15000 }).catch(() => null);
  throw error;
} finally {
  await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  await browser.close();
}
