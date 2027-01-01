import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const require=createRequire(import.meta.url);
const unregister=require('tsx/cjs/api').register();
const {terrainHeight}=require('../lib/world/model.ts');
unregister();
const root=process.env.PLAYWRIGHT_MODULE_ROOT;
if(!root)throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const {chromium}=createRequire(path.join(root,'package.json'))('playwright');
const out=process.env.WORLD_AUDIT_DIR||'artifacts/wildlens-canopy';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.WORLD_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:860,height:660},deviceScaleFactor:1});
page.setDefaultTimeout(180000);
const report={errors:[],method:'Actual island; ordinary menu, pointer, keyboard and shutter only; software WebGL'};
page.on('pageerror',e=>report.errors.push(e.message));
const read=()=>page.locator('canvas').evaluate(c=>({
 player:c.dataset.player,active:c.dataset.wildlensActive,aquatic:c.dataset.aquatic,
 yaw:Number(c.dataset.lensYaw),pitch:Number(c.dataset.lensPitch),position:c.dataset.lensPosition?.split(',').map(Number),
 drawCalls:c.dataset.drawCalls,triangles:c.dataset.triangles,frameP95:c.dataset.frameP95,
 renderAuditCalls:c.dataset.renderAuditCalls,renderAuditGroups:c.dataset.renderAuditGroups,
}));
async function aim(yaw,pitch){
 const current=await read();
 const dx=(current.yaw-yaw)/.003,dy=(current.pitch-pitch)/.003;
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/180));
 // Each motion is ordinary pointer input over the unobstructed upper viewfinder.
 for(let i=0;i<steps;i++){
  await page.mouse.move(450,285);await page.mouse.down();
  await page.mouse.move(450+dx/steps,285+dy/steps);await page.mouse.up();
 }
}
const base = process.env.WORLD_BASE_URL || 'http://127.0.0.1:3000';
const button = name => page.getByRole('button', {name, exact:true});
const subjects = [
  ['scarlet-macaw', 'Scarlet macaw', 45.35, terrainHeight(44,36)+9.75, 36.26],
  ['sloth', 'Sloth', 41, terrainHeight(40,43)+7, 43.38],
  ['other-macaw', null, 51.35, terrainHeight(50,37)+9.7, 37.35],
];
try {
  await page.goto(base, {waitUntil:'domcontentloaded'});
  await page.getByRole('link',{name:/Enter Sid’s iLand/}).click();
  await page.waitForURL(base+'/world');
  await button('Explore world').waitFor();
  report.homepage = page.url();
  await button('Explore world').click();
  await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.drawCalls)>0);
  await button('Open navigation menu').waitFor();
  assert.equal(await page.getByRole('group',{name:'WildLens alpine pilot'}).count(),0);
  await page.screenshot({path:out+'/opt-out.png'});
  report.optOut = true;
  console.log(report.homepage);
  // WildLens is an explicit opt-in. Audit telemetry only reads the camera pose.
  await page.goto(base+'/world?wildlens=1&world-render-audit=1',{waitUntil:'domcontentloaded'});
  await button('Explore world').click();
  await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.drawCalls)>0);
  await button('Open navigation menu').click();
  await page.getByRole('button',{name:/Rainforest Canopy to coast/i}).click();
  const tools = page.getByRole('group',{name:'WildLens alpine pilot'});
  await tools.getByRole('button',{name:'Camera',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.wildlensActive==='true');
  report.captures = [];
  const slider = page.getByRole('slider',{name:'WildLens zoom'});
  for (const [id,name,tx,ty,tz] of subjects) {
    const {position:[x,y,z]} = await read();
    console.log(id,x,y,z);
    await slider.focus();
    await page.keyboard.press('Home');
    assert.equal(await slider.inputValue(),'1');
    const yaw = Math.atan2(x-tx,z-tz);
    const current = (await read()).yaw;
    await aim(yaw+2*Math.PI*Math.round((current-yaw)/(2*Math.PI)),Math.atan2(ty-y,Math.hypot(tx-x,tz-z)));
    await slider.focus();
    await page.keyboard.press('End');
    assert.equal(await slider.inputValue(),'4');
    await page.getByRole('group',{name:/Camera viewfinder/}).focus();
    await page.keyboard.press('Space');
    await page.getByText(/Photograph saved\./).waitFor();
    const review = page.getByRole('complementary',{name:'Captured photograph review'});
    await review.getByText(name || /No registered wildlife recognized/, {exact:true}).first().waitFor({timeout:15000});
    const photo = page.getByRole('img',{name:'Your captured island photograph'});
    const data = await photo.evaluate(async img => {
      await img.decode();
      const blob = await (await fetch(img.src)).blob();
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    });
    assert.match(data,/^data:image\/jpeg;base64,/);
    await writeFile(out+'/'+id+'.jpg',Buffer.from(data.split(',')[1],'base64'));
    report.captures.push({id,recognized:name,pose:await read()});
    await button('Continue photographing').click();
  }
  await button('Close WildLens camera').click();
  await tools.getByRole('button',{name:'Journal',exact:true}).click();
  const journal = page.getByRole('dialog',{name:'Visitor field journal'});
  await journal.getByText('3 photographs',{exact:true}).waitFor();
  await page.screenshot({path:out+'/journal.png'});
  const photos = journal.getByRole('listitem').filter({has: page.locator('time')});
  report.journal = await photos.locator('strong').allTextContents();
  console.log(report.journal);
  assert.deepEqual([...report.journal].sort(), subjects.map(([,name])=>name || 'Unidentified wildlife').sort());
  for (const [id,name] of subjects) {
    const row = photos.filter({has:page.getByText(name || 'Unidentified wildlife',{exact:true})});
    await row.getByText(/Rainforest ·/).waitFor({timeout:10000});
    if (!name) {
      assert.equal(await row.getByText('Review encounter').count(),0);
      continue;
    }
    await row.getByText('Review encounter').click();
    await row.getByText('Compare with real wildlife').click();
    const archive = row.getByRole('img',{name:'Owner archive photograph: '+(id==='sloth' ? 'Three-toed sloth' : name)});
    await row.getByText('Archive identification: '+(id==='sloth' ? 'likely' : 'confident'),{exact:true}).waitFor();
    await archive.scrollIntoViewIfNeeded({timeout:15000});
    await archive.evaluate(img=>img.decode());
    await page.screenshot({path:out+'/'+id+'-comparison.png'});
    await row.getByText('Close encounter review').click();
  }
  assert.deepEqual(report.errors,[]);
  report.passed = true;
} catch(error) {
  report.failure=String(error);
  await page.screenshot({path:out+'/failure.png'}).catch(()=>{});
  throw error;
} finally {
  await writeFile(out+'/result.json',JSON.stringify(report,null,2));
  await browser.close();
}
