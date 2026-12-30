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
const out=process.env.WORLD_AUDIT_DIR||'artifacts/wildlens-island';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.WORLD_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1000,height:760},deviceScaleFactor:1});
page.setDefaultTimeout(90000);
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
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/100));
 // Each motion is ordinary pointer input over the unobstructed upper viewfinder.
 for(let i=0;i<steps;i++){
  await page.mouse.move(450,180);await page.mouse.down();
  await page.mouse.move(450+dx/steps,180+dy/steps,{steps:2});await page.mouse.up();
 }
}
try{
 await page.goto((process.env.WORLD_BASE_URL||'http://127.0.0.1:3000')+'/world?wildlens=1&world-render-audit=1',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Explore world',exact:true}).click();
 await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.drawCalls)>0);
 await page.getByRole('button',{name:'Open navigation menu'}).click();
 await page.getByRole('button',{name:'02 Granite ridge Things I build',exact:true}).click();
 await page.getByRole('group',{name:'WildLens alpine pilot'}).getByRole('button',{name:'Camera',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.wildlensActive==='true');
 await page.getByText('Camera active. Walking and swimming controls remain available.',{exact:true}).waitFor();
 report.initial=await read();console.log("Initial",report.initial);
 assert.ok(report.initial.position?.every(Number.isFinite),'read-only lens telemetry available');
 await aim(Math.atan2(-6,13),0);
 await page.getByRole('group',{name:/Camera viewfinder/}).focus();
 await page.keyboard.down('w');
 try{await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.player?.split(',')[1])<=-63,null,{timeout:60000});}
 finally{await page.keyboard.up('w');}
 report.moved=await read();console.log("Moved",report.moved);
 assert.notEqual(report.moved.player,report.initial.player);
 assert.equal(report.moved.aquatic,'land');
 const [x,y,z]=report.moved.position;
 const target={x:17,y:terrainHeight(17,-70)+.49,z:-70};
 await aim(Math.atan2(x-target.x,z-target.z),Math.atan2(target.y-y,Math.hypot(target.x-x,target.z-z)));
 const slider=page.getByRole('slider',{name:'WildLens zoom'});
 await slider.focus();await page.keyboard.press('End');assert.equal(await slider.inputValue(),'4');
 const beforeRangeArrow=await read();
 await page.keyboard.press('ArrowLeft');assert.equal(await slider.inputValue(),'3.9');
 const afterRangeArrow=await read();
 assert.equal(afterRangeArrow.yaw,beforeRangeArrow.yaw,'Native range arrow must not aim the camera');
 assert.equal(afterRangeArrow.pitch,beforeRangeArrow.pitch);
 await page.keyboard.press('End');
 report.aimed=await read();
 await page.screenshot({path:out+'/island-viewfinder.png'});
 const finder=page.getByRole('group',{name:/Camera viewfinder/});
 await finder.focus();
 const grid=page.getByRole('button',{name:'Composition grid'});
 assert.equal(await grid.getAttribute('aria-pressed'),'true');
 await page.keyboard.press('g');
 assert.equal(await grid.getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('[data-composition-grid]').count(),0);
 await grid.click();
 assert.equal(await grid.getAttribute('aria-pressed'),'true');
 await finder.focus();
 await page.keyboard.press('q');assert.equal(await slider.inputValue(),'3.8');
 await page.keyboard.press('e');assert.equal(await slider.inputValue(),'4');
 await page.keyboard.press('e');assert.equal(await slider.inputValue(),'4');
 await page.keyboard.press('Tab');
 assert.notEqual(await finder.evaluate(el=>document.activeElement===el),true,'Tab remains keyboard navigation');
 await finder.focus();
 await page.keyboard.press('Space');
 await page.getByText(/Photograph saved\./).waitFor();
 await page.getByRole('dialog',{name:'WildLens alpine camera'}).getByRole('img',{name:'Your captured island photograph'}).evaluate(img=>img.decode());
 await page.screenshot({path:out+'/island-discovery.png'});
 const row=await page.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('wildlens-visitor-journal');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  try{
   const rows=await new Promise((resolve,reject)=>{const r=db.transaction('captures').objectStore('captures').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
   const row=rows.at(-1);const bitmap=await createImageBitmap(row.image);const width=bitmap.width,height=bitmap.height;bitmap.close();
   const data=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(row.image);});
   return {ids:row.animalIds,bytes:row.image.size,type:row.image.type,width,height,region:row.regionId,data};
  }finally{db.close();}
 });
 const {data,...capture}=row;report.capture=capture;
 await writeFile(out+'/island-pika.jpg',Buffer.from(data.split(',')[1],'base64'));
 assert.ok(capture.ids.includes('american-pika'),'Actual island must positively recognize its visible pika');
 assert.equal(capture.region,'mountain');assert.equal(capture.type,'image/jpeg');
 assert.ok(capture.bytes>0&&capture.bytes<=2*1024*1024);
 const comparison=page.getByRole('region',{name:'Real-world comparison'});
 const ownerPhoto=comparison.getByRole('img',{name:'Owner archive photograph: American pika'});
 await ownerPhoto.scrollIntoViewIfNeeded();await ownerPhoto.evaluate(img=>img.decode());
 assert.equal(await comparison.getByRole('link',{name:'View real-world photograph'}).getAttribute('href'),'/photography/wild#american-pika');
 await page.screenshot({path:out+'/island-comparison.png'});
 await page.getByRole('button',{name:'Hide archive comparison',exact:true}).click();
 await page.getByRole('button',{name:'Continue photographing',exact:true}).click();
 assert.equal(await page.getByRole('complementary',{name:'Captured photograph review'}).count(),0);
 await page.getByRole('button',{name:'Close WildLens camera'}).click();
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.wildlensActive==='false');
 report.restored=await read();assert.equal(report.restored.aquatic,report.initial.aquatic);
 await page.getByRole('group',{name:'WildLens alpine pilot'}).getByRole('button',{name:'Journal',exact:true}).click();
 const journal=page.getByRole('dialog',{name:'Visitor field journal'});
 await journal.getByText('1 photograph',{exact:true}).waitFor();
 const expedition=journal.getByRole('progressbar',{name:'First encounter'});
 assert.equal(await expedition.getAttribute('value'),'1');
 await journal.getByRole('button',{name:'Review encounter',exact:true}).click();
 await journal.getByRole('button',{name:'Compare with real wildlife',exact:true}).click();
 const journalPhoto=journal.getByRole('img',{name:'Owner archive photograph: American pika'});
 await journalPhoto.scrollIntoViewIfNeeded();await journalPhoto.evaluate(img=>img.decode());
 await page.screenshot({path:out+'/island-expeditions.png'});
 await journal.getByRole('button',{name:/Delete photograph of/}).click();
 await journal.getByRole('button',{name:'Delete',exact:true}).click();
 await journal.getByText('0 photographs',{exact:true}).waitFor();
 assert.equal(await expedition.getAttribute('value'),'0');
 await journal.getByRole('button',{name:'Close field journal'}).click();
 report.comparison=true;report.expeditionDeletion=true;
 assert.deepEqual(report.errors,[]);
 report.passed=true;
 console.log(JSON.stringify(report,null,2));
}catch(error){report.failure=String(error);report.last=await read().catch(()=>null);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}
finally{await writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();}
