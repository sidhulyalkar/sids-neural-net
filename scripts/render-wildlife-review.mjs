import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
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
const sources = Object.fromEntries(await Promise.all(
  ['components/world/worldFaunaGeometry.ts', 'components/world/worldPikaGeometry.ts'].map(async file => [file, await readFile(file,'utf8')])));
const sourceHashes = Object.fromEntries(Object.entries(sources).map(([file, source]) => [file, createHash('sha256').update(source).digest('hex')]));
const sourceHash = createHash('sha256').update(JSON.stringify(sources)).digest('hex');
const bundle = await build({ entryPoints:['tests/fixtures/wildlife-review.browser.ts'], bundle:true,
  platform:'browser', format:'iife', write:false, tsconfig:'tsconfig.json' });
const js = bundle.outputFiles[0].text;
const bundleHash = createHash('sha256').update(js).digest('hex');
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
  const poses = [
    {name:'motion-neutral',breath:0,head:0},
    {name:'motion-left',breath:1,head:-1},
    {name:'motion',breath:1,head:1},
  ];
  for (const pose of poses) {
    report.push(await page.evaluate(pose=>window.wildlifeReview.render('three-quarter',pose),pose));
    await page.locator('canvas').screenshot({path:path.join(out,`${pose.name}.png`)});
  }
  const frameDirectory = await mkdtemp(path.join(tmpdir(),'wildlife-review-'));
  try {
    // Deterministic isolated morph demonstration, not island animation cadence.
    for(let frame=0;frame<48;frame++) {
      const t=frame/12,pose={breath:.5+.5*Math.sin(t*Math.PI),head:Math.sin(t*Math.PI/2)};
      await page.evaluate(pose=>window.wildlifeReview.render('three-quarter',pose),pose);
      await page.locator('canvas').screenshot({path:path.join(frameDirectory,`frame-${String(frame).padStart(3,'0')}.png`)});
    }
    await promisify(execFile)('ffmpeg',['-y','-loglevel','error','-framerate','12','-i',path.join(frameDirectory,'frame-%03d.png'),
      '-vf','scale=640:-2','-c:v','libvpx-vp9','-crf','36','-b:v','0','-pix_fmt','yuv420p',path.join(out,'motion.webm')]);
  } finally { await rm(frameDirectory,{recursive:true,force:true}); }
  assert.deepEqual(errors,[]);
  await mkdir(path.join(out,'sources'),{recursive:true});
  for (const [file,source] of Object.entries(sources)) await writeFile(path.join(out,'sources',path.basename(file)+'.txt'),source);
  await writeFile(path.join(out,'report.json'),JSON.stringify({label,sourceHash,sourceHashes,bundleHash,scope:'Isolated software-rendered WebGL anatomy and morph review; deterministic 4-second 12fps pose video, not island animation cadence or physical GPU evidence',views:report,errors},null,2));
  console.log(JSON.stringify({out,sourceHash,sourceHashes,bundleHash,views:report},null,2));
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
