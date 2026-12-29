import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const output = 'artifacts/wildlens-journal';
await mkdir(output, { recursive: true });
const temp = await mkdtemp(path.join(os.tmpdir(), 'wildlens-journal-'));
const result = { checks: [], errors: [] };
let browser;
try {
  // Compile actual production storage code, not a duplicate or fake IndexedDB.
  execFileSync(process.execPath, [
    'node_modules/typescript/bin/tsc', '--target', 'ES2022', '--module', 'ESNext',
    '--moduleResolution', 'Bundler', '--lib', 'ES2022,DOM', '--strict',
    '--skipLibCheck', '--rootDir', '.', '--outDir', temp,
    'tests/fixtures/wildlens-journal.browser.ts', 'lib/world/wildlens/visitorJournal.ts',
  ], { stdio: 'inherit' });
  const fixture = await readFile(path.join(temp, 'tests/fixtures/wildlens-journal.browser.js'), 'utf8');
  const storage = await readFile(path.join(temp, 'lib/world/wildlens/visitorJournal.js'), 'utf8');
  // Isolated synthetic HTTPS origin; no actual website or external network.
  const origin = 'https://wildlens-journal.test';
  browser = await chromium.launch({ executablePath: process.env.WORLD_BROWSER_EXECUTABLE, headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext();
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>WildLens isolated journal fixture</title>' });
    if (url.pathname === '/tests/fixtures/wildlens-journal.browser.js') return route.fulfill({ contentType: 'text/javascript', body: fixture });
    if (url.pathname === '/lib/world/wildlens/visitorJournal' || url.pathname === '/lib/world/wildlens/visitorJournal.js') return route.fulfill({ contentType: 'text/javascript', body: storage });
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => result.errors.push(error.message));
  await page.goto(origin);
  assert.equal(await page.evaluate(() => isSecureContext && typeof indexedDB !== 'undefined'), true);
  result.checks = await page.evaluate(async () => {
    const fixture = await import('/tests/fixtures/wildlens-journal.browser.js');
    return await fixture.runJournalBrowserFixtures();
  });
  assert.equal(result.checks.length, 7);
  assert.deepEqual(result.errors, []);
  await context.close();
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  result.errors.push(String(error));
  throw error;
} finally {
  if (browser) await browser.close();
  await rm(temp, { recursive: true, force: true });
  await writeFile(path.join(output, 'result.json'), JSON.stringify(result, null, 2));
}
