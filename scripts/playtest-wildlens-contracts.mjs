import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const root = process.env.PLAYWRIGHT_MODULE_ROOT;
if (!root) throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
// Use the existing lockfile-pinned esbuild dependency of tsx. No new package or public route.
const require = createRequire(import.meta.url);
const { build } = createRequire(require.resolve('tsx'))('esbuild');
const bundle = await build({ entryPoints:['tests/fixtures/wildlens-browser-entry.ts'],
  bundle:true, platform:'browser', format:'iife', write:false, tsconfig:'tsconfig.json' });
const js = bundle.outputFiles[0].text;
const html = '<!doctype html><html><head><meta charset="utf-8"><title>WildLens isolated fixtures</title></head><body><pre data-status="running"></pre><script src="/fixture.js"></script></body></html>';
const server = createServer((req,res) => {
  if (req.url === '/fixture.js') { res.writeHead(200,{'Content-Type':'text/javascript'}); res.end(js); }
  else if (req.url === '/') { res.writeHead(200,{'Content-Type':'text/html'}); res.end(html); }
  else { res.writeHead(404); res.end(); }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const out = 'artifacts/wildlens-contracts';
await mkdir(out,{recursive:true});
let browser;
try {
  browser = await chromium.launch({executablePath:process.env.WORLD_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  const result = page.locator('pre');
  await page.waitForFunction(()=>document.querySelector('pre')?.dataset.status!=='running',null,{timeout:90000});
  const status = await result.getAttribute('data-status'), report = await result.textContent();
  await writeFile(out+'/result.json',JSON.stringify({status,report:status==='passed'?JSON.parse(report):report,errors},null,2));
  assert.equal(status,'passed',report);
  assert.deepEqual(errors,[]);
  console.log(report);
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
