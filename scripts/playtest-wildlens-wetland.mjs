import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(import.meta.url);
const unregister = require('tsx/cjs/api').register();
const { terrainHeight, seaFloorHeight } = require('../lib/world/model.ts');
const { FIELD_ANIMALS } = require('../lib/world/wildlens/fieldRoster.ts');
const { fieldPoint } = require('../components/world/fieldEncounters.ts');
unregister();
const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const out = process.env.WORLD_AUDIT_DIR || 'artifacts/wetland';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.WORLD_BROWSER_EXECUTABLE,
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 860, height: 660 }, deviceScaleFactor: 1 });
const pageDefaultTimeout = 180000;
page.setDefaultTimeout(pageDefaultTimeout);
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
const falls = '06 Fern falls Follow the water';
const openers = [
  ['sally-lightfoot-crab', 'Sally Lightfoot crab', 0.11, false, '05 Lagoon reef South Pacific reef', 59, 12],
  // Preserve the former blocked landing view as an independent negative.
  ['sally-lightfoot-crab', 'Unidentified wildlife', 0.11, false, undefined, 58, 20, 'blocked'],
  [
    'octopus',
    'Octopus',
    0.28,
    false,
    '07 Submerged Moss Canyon Swim through a living reef passage',
    -65,
    -62,
  ],
  ['great-egret', 'Unidentified wildlife', 0.6, true, falls],
];
const rotation = [
  ['great-egret', 'Unidentified wildlife', 0.6, true],
  ['red-eared-slider', 'Red-eared slider', 0.1],
  ['killdeer', 'Killdeer', 0.18],
  ['american-white-pelican', 'American white pelican', 0.6],
  ['black-phoebe', 'Black phoebe', 0.18],
  ['canada-goose', 'Canada goose', 0.45],
  ['american-bullfrog', 'American bullfrog', 0.11],
  ['great-blue-heron', 'Great blue heron', 0.6],
  ['mallard', 'Mallard', 0.32],
  ['newt', 'Pacific newt', 0.09],
];
const coast = [
  ['snowy-egret', 'Snowy egret', 0.49, false, '04 Wild coast Cold-water coast', -29, 21],
  ['snowy-egret', 'Unidentified wildlife', 0.49, true, undefined, -29, 21],
];
const visits = process.argv.includes('--rotation')
  ? rotation
  : process.argv.includes('--coast')
    ? coast
    : openers;
report.shots = [];
try {
  await page.goto(base + '/world?wildlens=1&world-render-audit=1', { waitUntil: 'domcontentloaded' });
  await button('Explore world').click();
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.drawCalls) > 0);
  for (const [id, name, offset, aimAway, destination, expectedX, expectedZ, control] of visits) {
    const animal = FIELD_ANIMALS.find((a) => a.id === id);
    assert.ok(animal, id);
    const { x: tx, z: tz } = control ? { x: expectedX, z: expectedZ } : fieldPoint(animal);
    if (expectedX !== undefined) assert.deepEqual([tx, tz], [expectedX, expectedZ], id);
    else assert.equal(animal.site, 'falls');
    if (destination || !report.shots.length) {
      await button('Open navigation menu').click();
      await button(destination || falls).click();
    }
    console.log('Waiting for', id);
    const key = control || (aimAway ? 'away' : id);
    await page.waitForFunction(
      (id) => document.querySelector('canvas')?.dataset.fieldVisitor === 'field-' + id,
      id,
      { timeout: pageDefaultTimeout },
    );
    console.log('Found', id, await read().then((p) => [p.aquatic, p.player]));
    await button('Camera').click();
    await page.waitForFunction(() => document.querySelector('canvas')?.dataset.wildlensActive === 'true');
    const {
      position: [x, y, z],
      yaw,
    } = await read();
    console.log(id, x, y, z, yaw);
    const desired = Math.atan2(x - tx, z - tz) + (aimAway ? Math.PI : 0);
    await aim(
      desired + 2 * Math.PI * Math.round((yaw - desired) / (2 * Math.PI)),
      Math.atan2(
        (id === 'octopus' ? seaFloorHeight : terrainHeight)(tx, tz) + offset - y,
        Math.hypot(x - tx, z - tz),
      ),
    );
    const slider = page.getByRole('slider', { name: 'WildLens zoom' });
    await slider.focus();
    await page.keyboard.press('End');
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
    await writeFile(out + '/' + key + '.jpg', Buffer.from(data.split(',')[1], 'base64'));
    const shot = {
      id,
      negative: name === 'Unidentified wildlife',
      pose: await read(),
      caption: await review.locator('figure p').first().innerText(),
    };
    report.shots.push(shot);
    console.log(id, shot.caption);
    assert.ok(data.startsWith('data:image/jpeg;base64,'));
    const archive = review.getByRole('link', { name: 'View real-world photograph' });
    if (name !== 'Unidentified wildlife' && shot.caption === name) await archive.waitFor();
    shot.link = await archive.evaluateAll((links) => links.map((l) => l.getAttribute('href')));
    const unidentified = name === 'Unidentified wildlife';
    const expectedCaption = unidentified
      ? 'No registered wildlife recognized. Some animals are not yet photographable.'
      : name;
    shot.valid =
      shot.caption === expectedCaption &&
      JSON.stringify(shot.link) === JSON.stringify(unidentified ? [] : ['/photography/wild#' + id]);
    await writeFile(out + '/result.json', JSON.stringify(report, null, 2));
    await page.screenshot({ path: out + '/' + key + '.png' });
    await button('Continue photographing').click();
    await button('Close WildLens camera').click();
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await button('Explore world').click();
  await button('Journal').click();
  const journal = page.getByRole('dialog', { name: 'Visitor field journal' });
  await journal.getByText(visits.length + ' photographs', { exact: true }).waitFor();
  const photos = journal.getByRole('listitem').filter({ has: page.locator('time') });
  report.journal = await photos.locator('strong').allTextContents();
  assert.equal(await photos.count(), visits.length);
  for (const img of await photos.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((i) => i.decode());
  }
  await page.screenshot({ path: out + '/journal.png' });
  assert.deepEqual(report.journal.sort(), visits.map((v) => v[1]).sort());
  for (const shot of report.shots) {
    assert.ok(shot.valid, shot.id);
    assert.equal(shot.pose.aquatic, shot.id === 'octopus' ? 'dive' : 'land');
    assert.ok(Number(shot.pose.renderAuditCalls) > 0 && Number(shot.pose.renderAuditCalls) < 100, shot.id);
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
