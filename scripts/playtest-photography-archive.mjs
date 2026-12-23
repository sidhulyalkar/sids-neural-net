import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const moduleRoot = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!moduleRoot) throw new Error('PLAYWRIGHT_MODULE_ROOT is required');
const { chromium } = createRequire(path.join(moduleRoot, 'package.json'))('playwright');
const base = process.env.PHOTOGRAPHY_BASE_URL ?? 'http://127.0.0.1:3000';
const out = 'artifacts/photography-archive';
await mkdir(out, { recursive: true });
// CI runners have no guaranteed native GPU. Explicitly enable the same software
// WebGL path used by the island browser gates; do not waive page-error checks.
const browser = await chromium.launch({ headless: true, channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const evidence = [];
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    const errors = [], requests = new Set();
    page.on('pageerror', e => errors.push({ route: new URL(page.url()).pathname, message: e.message }));
    page.on('request', r => { requests.add(new URL(r.url()).pathname); });
    await page.goto(base + '/photography/wild', { waitUntil: 'domcontentloaded' });
    const opener = page.getByRole('button', { name: /: open photo$/ }).first();
    await opener.waitFor();
    await opener.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const img = document.querySelector('button[aria-label$=": open photo"] img');
      return img?.complete && img.naturalWidth > 0;
    });
    assert.equal([...requests].filter(p => /^\/wild\/(?!thumbs\/).*\.webp$/.test(p)).length, 0);
    await opener.focus();
    await opener.click();
    const photo = page.getByRole('dialog');
    await photo.waitFor();
    await photo.locator('img').evaluate(img => img.decode());
    assert.match(await photo.locator('img').getAttribute('src'), /^\/wild\/(?!thumbs\/)/);
    await page.keyboard.press('Escape');
    await photo.waitFor({ state: 'detached' });
    assert.ok(await opener.evaluate(el => el === document.activeElement));
    await page.screenshot({ path: out + '/wild-' + viewport.width + '.png' });
    assert.deepEqual(errors, [], 'wildlife route hydration and viewer');
    assert.equal(await page.locator('#american-pika').count(), 1, 'stable animal deep link');
    requests.clear();
    await page.goto(base + '/photography/marine', { waitUntil: 'domcontentloaded' });
    const play = page.getByRole('button', { name: 'Play the reel', exact: true });
    await play.waitFor();
    await play.scrollIntoViewIfNeeded();
    assert.equal(await page.locator('video').count(), 0);
    assert.equal([...requests].filter(p => p.startsWith('/marine/') && p.endsWith('.mp4')).length, 0);
    await play.click();
    await page.waitForFunction(() => Array.from(document.querySelectorAll('video')).some(v => !v.paused && v.readyState >= 2), null, { timeout: 30000 });
    const watch = page.getByRole('button', { name: /Watch .* full screen/ }).first();
    await watch.click();
    const theatre = page.getByRole('dialog');
    await theatre.waitFor();
    await page.waitForFunction(() => Array.from(document.querySelectorAll('video')).filter(v => !v.closest('[role="dialog"]')).every(v => v.paused));
    await page.waitForFunction(() => {
      const v = document.querySelector('[role="dialog"] video');
      return v && v.readyState >= 2;
    }, null, { timeout: 30000 });
    await page.screenshot({ path: out + '/marine-theatre-' + viewport.width + '.png' });
    await page.keyboard.press('Escape');
    await theatre.waitFor({ state: 'detached' });
    assert.deepEqual(errors, []);
    evidence.push({ viewport, thumbnailFirst: true, posterOnlyReducedMotion: true, explicitPlayback: true, backgroundPaused: true, errors });
    // A live motion-preference change must affect autoplay without a reload.
    await page.goto(base + '/photography/marine', { waitUntil: 'domcontentloaded' });
    const reelPlay = page.getByRole('button', { name: 'Play the reel', exact: true });
    await reelPlay.waitFor();
    await reelPlay.scrollIntoViewIfNeeded();
    assert.equal(await page.locator('video').count(), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.getByRole('button', { name: 'Pause the reel', exact: true }).waitFor();
    await page.waitForFunction(() => Array.from(document.querySelectorAll('video')).some(v => !v.paused && v.readyState >= 2), null, { timeout: 30000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await reelPlay.waitFor();
    await page.waitForFunction(() => Array.from(document.querySelectorAll('video')).every(v => v.paused));
    assert.deepEqual(errors, [], 'live motion-preference change');
    evidence.push({ viewport, liveMotionPreference: true });
    await page.goto(base + '/travel', { waitUntil: 'domcontentloaded' });
    const map = page.getByRole('region', { name: 'Map of places' });
    await map.waitFor();
    const trips = map.getByRole('button', { name: /^Trips/ });
    const links = map.locator('ol a');
    await trips.waitFor();
    await page.waitForFunction(() => document.querySelector('section[aria-label="Map of places"] ol a'));
    const all = await links.count();
    await trips.click();
    await page.waitForFunction(n => document.querySelectorAll('section[aria-label="Map of places"] ol a').length < n, all);
    assert.equal(await trips.getAttribute('aria-pressed'), 'false');
    await trips.click();
    await page.waitForFunction(n => document.querySelectorAll('section[aria-label="Map of places"] ol a').length === n, all);
    await map.locator('canvas[data-travel-globe-ready="true"]').waitFor({ timeout: 30000 });
    await page.screenshot({ path: out + '/travel-' + viewport.width + '.png' });
    const story = page.locator('a[href="/travel/costa-rica-2023"]').first();
    await story.focus();
    await story.press('Enter');
    await page.waitForURL('**/travel/costa-rica-2023');
    await page.getByRole('heading', { name: /costa rica/i }).first().waitFor();
    assert.deepEqual(errors, []);
    evidence.push({ viewport, travelFilters: true, globeMounted: true, rendererCreated: true, graphicsMode: 'software WebGL', keyboardTripNavigation: true, errors });
    await page.close();
  }
  const fallback = await browser.newPage({ viewport: { width: 1000, height: 760 }, reducedMotion: 'reduce' });
  try {
    const fallbackErrors = [];
    fallback.on('pageerror', e => fallbackErrors.push(e.message));
    await fallback.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        if (kind === 'webgl' || kind === 'webgl2' || kind === 'experimental-webgl') return null;
        return original.call(this, kind, ...args);
      };
    });
    await fallback.goto(base + '/travel', { waitUntil: 'domcontentloaded' });
    const map = fallback.getByRole('region', { name: 'Map of places' });
    await map.getByText('Interactive globe unavailable. Explore places using the trip list and filters.').waitFor();
    assert.equal(await map.locator('canvas').count(), 0, 'unsupported WebGL must not mount the renderer');
    const trips = map.getByRole('button', { name: /^Trips/ });
    const count = await map.locator('ol a').count();
    await trips.click();
    await fallback.waitForFunction(n => document.querySelectorAll('section[aria-label="Map of places"] ol a').length < n, count);
    await trips.click();
    await fallback.waitForFunction(n => document.querySelectorAll('section[aria-label="Map of places"] ol a').length === n, count);
    await map.locator('a[href="/travel/costa-rica-2023"]').first().press('Enter');
    await fallback.waitForURL('**/travel/costa-rica-2023');
    assert.deepEqual(fallbackErrors, []);
    evidence.push({ webglUnavailable: true, tripListStillUsable: true, errors: fallbackErrors });
  } finally { await fallback.close(); }
} finally {
  await writeFile(out + '/result.json', JSON.stringify(evidence, null, 2));
  await browser.close();
}
