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
const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const evidence = [];
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    const errors = [], requests = new Set();
    page.on('pageerror', e => errors.push(e.message));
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
    assert.deepEqual(errors, [], 'wild archive hydration and interaction');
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
    assert.deepEqual(errors, [], 'marine archive hydration and interaction');
    evidence.push({ viewport, thumbnailFirst: true, posterOnlyReducedMotion: true, explicitPlayback: true, backgroundPaused: true, errors });
    await page.close();
  }
} finally {
  await writeFile(out + '/result.json', JSON.stringify(evidence, null, 2));
  await browser.close();
}
