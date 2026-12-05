import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const moduleRoot = process.env.PLAYWRIGHT_MODULE_ROOT || '/tmp/wildlens-playwright';
const { chromium } = createRequire(path.join(moduleRoot, 'package.json'))('playwright');
const require = createRequire(import.meta.url);
const { build } = createRequire(require.resolve('tsx'))('esbuild');
const label = process.argv[2] || 'current';
assert.match(label,/^[a-zA-Z0-9_-]+$/,'Use a simple review label');
const out = path.resolve('artifacts/wildlife-review',label);
await mkdir(out,{recursive:true});
// Preserve the exact imported geometry source alongside the actual render evidence.
const source = await readFile('components/world/worldFaunaGeometry.ts','utf8');
const sourceHash = createHash('sha256').update(source).digest('hex');
const bundle = await build({ entryPoints:['tests/fixtures/wildlife-review.browser.ts'], bundle:true,
  platform:'browser', format:'iife', write:false, tsconfig:'tsconfig.json' });
const js = bundle.outputFiles[0].text;
const html='<!doctype html><html><head><meta charset="utf-8"><title>Pika isolated WebGL anatomy review</title><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style></head><body><script src="/fixture.js"></script></body></html>';
const server = createServer((req,res)=>{
  if(req.url==='/fixture.js'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end(js);}
  else if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);}
  else {res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1000,height:800},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.wildlifeReview);
  const views=await page.evaluate(()=>window.wildlifeReview.views), report=[];
  for(const view of views){
    report.push(await page.evaluate(view=>window.wildlifeReview.render(view),view));
    await page.locator('canvas').screenshot({path:path.join(out,`${view}.png`)});
  }
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'geometry-source.ts'),source);
  await writeFile(path.join(out,'report.json'),JSON.stringify({label,sourceHash,scope:'Isolated software-rendered WebGL anatomy review; not island or physical GPU evidence',views:report,errors},null,2));
  console.log(JSON.stringify({out,sourceHash,views:report},null,2));
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
