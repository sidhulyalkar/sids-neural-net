#!/usr/bin/env node
/**
 * Renders the /lineups flyers into the stills Sid's iLand hangs in the arcade cavern.
 *
 *   npm run build && npx next start -p 3124 &
 *   PLAYWRIGHT_CHROME=/usr/bin/google-chrome node scripts/render-cavern-lineup-posters.mjs http://127.0.0.1:3124
 *
 * Writes public/world/arcade-cavern/lineups/<year>.jpg (600x800) and <year>-m.jpg (300x400).
 * Uses each card exactly as the page draws it (shader still, art, type), at rest: no hover tilt.
 * playwright-core is not a project dependency; install it next to the script or globally to run this.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://127.0.0.1:3124';
const out = path.resolve('public/world/arcade-cavern/lineups');
const { chromium } = await import('playwright-core');

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2.4 });
await page.goto(base + '/lineups', { waitUntil: 'networkidle' });
const cards = page.locator('button[aria-label^="Open the "][aria-label*=" lineup"]');
const count = await cards.count();
if (count === 0) throw Error('No lineup cards found at ' + base + '/lineups');
// Wait for every card's shader still (a data: URL background) or give up after 60 s and keep the SVG art.
await page
  .waitForFunction((n) => document.querySelectorAll('button[aria-label*=" lineup"] [style*="data:image"]').length >= n, count, { timeout: 60000 })
  .catch(() => console.warn('shader stills not all ready; rendering with what is there'));
await page.mouse.move(1, 1);
// Site chrome that floats over the page (cursor, camera prompt, nav) must not end up on a poster.
await page.evaluate(() => {
  for (const el of document.querySelectorAll('body *')) {
    const pos = getComputedStyle(el).position;
    if ((pos === 'fixed' || pos === 'sticky') && !el.closest('button[aria-label*=" lineup"]')) (el).style.visibility = 'hidden';
  }
});
await mkdir(out, { recursive: true });
for (let i = 0; i < count; i++) {
  const card = cards.nth(i);
  const year = (await card.getAttribute('aria-label'))?.match(/(\d{4})/)?.[1];
  if (!year) continue;
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const png = await card.locator('.tilt-body').first().screenshot({ animations: 'disabled' });
  await sharp(png).resize(600, 800, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(out, `${year}.jpg`));
  await sharp(png).resize(300, 400, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, `${year}-m.jpg`));
  console.log('poster', year);
}
await browser.close();
