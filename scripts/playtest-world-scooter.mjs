import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
import path from "node:path";
const root=process.env.PLAYWRIGHT_MODULE_ROOT;
if(!root)throw Error("Set PLAYWRIGHT_MODULE_ROOT");
const require=createRequire(path.join(root,"package.json"));
const {chromium}=require("playwright");
const base=process.env.WORLD_BASE_URL||"http://127.0.0.1:3000";
const out=process.env.WORLD_AUDIT_DIR||"artifacts/scooter";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],results=[];
try{
 const page=await browser.newPage({viewport:{width:1366,height:900}});
 page.on("pageerror",error=>errors.push(error.message));
 const response=await page.goto(base+"/world/scooter-lab");
 assert.equal(response.status(),200);
 const stage=page.getByTestId("scooter-stage");
 await stage.locator("canvas").waitFor({timeout:30000});
 await stage.focus();
 await page.keyboard.down("w");
 try{await page.waitForFunction(()=>Number(document.querySelector('[data-testid="scooter-stage"]').dataset.speed)>2,{},{timeout:25000});}
 finally{await page.keyboard.up("w");}
 await page.waitForFunction(()=>document.querySelector('[data-testid="scooter-stage"]').dataset.stance==="ride",{},{timeout:15000});
 results.push("keyboard kick and planted coast");
 await page.getByRole("button",{name:"Reset ride"}).click();
 await page.waitForFunction(()=>Number(document.querySelector('[data-testid="scooter-stage"]').dataset.speed)===0);
 await page.keyboard.down("Space");await page.keyboard.up("Space");
 await page.waitForFunction(()=>document.querySelector('[data-testid="scooter-stage"]').dataset.phase==="air",{},{timeout:12000});
 await page.screenshot({path:out+"/airborne.png"});
 await page.waitForFunction(()=>document.querySelector('[data-testid="scooter-stage"]').dataset.phase==="ground",{},{timeout:15000});
 results.push("hop and landing");
 await page.screenshot({path:out+"/desktop.png"});
 await page.getByRole("button",{name:"Grove halfpipe",exact:true}).click();
 await page.waitForFunction(()=>{const s=document.querySelector('[data-testid="scooter-stage"]');return s.dataset.course==="halfpipe"&&Number(s.dataset.y)>1;},{},{timeout:20000});
 await stage.focus();await page.keyboard.down("w");
 try{await page.waitForFunction(()=>Number(document.querySelector('[data-testid="scooter-stage"]').dataset.x)>.2,{},{timeout:25000});}finally{await page.keyboard.up("w");}
 await page.screenshot({path:out+"/grove-halfpipe.png"});
 await page.getByRole("button",{name:"Grove spine",exact:true}).click();
 await page.waitForFunction(()=>{const s=document.querySelector('[data-testid="scooter-stage"]');return s.dataset.course==="spine"&&Number(s.dataset.z)<-3;},{},{timeout:20000});
 await page.screenshot({path:out+"/grove-spine.png"});
 results.push("authored island surface selection and halfpipe traversal start");
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 mobile.on("pageerror",error=>errors.push(error.message));
 await mobile.goto(base+"/world/scooter-lab");
 await mobile.getByTestId("scooter-stage").locator("canvas").waitFor({timeout:30000});
 assert.equal(await mobile.getByRole("button",{name:"Camera signals",exact:true}).count(),0);
 const controls=mobile.getByLabel("Scooter controls");
 const bounds=await controls.evaluate(el=>{const canvas=document.querySelector('[data-testid="scooter-stage"] canvas');const c=canvas.getBoundingClientRect();return [...el.querySelectorAll("button")].map(b=>{const r=b.getBoundingClientRect();return {name:b.textContent,x:r.x,y:r.y,width:r.width,height:r.height,canvasBottom:c.bottom,viewportWidth:innerWidth};});});
 assert.equal(bounds.length,10);
 assert.ok(bounds.every(r=>r.y>=r.canvasBottom-1&&r.x>=0&&r.x+r.width<=r.viewportWidth&&r.height>=44),JSON.stringify(bounds));
 results.push("mobile controls separated from canvas; sensing overlay absent");
 const kick=mobile.getByRole("button",{name:"Kick",exact:true});
 // Mouse pointer path exercises the same capture handlers used by touch;
 // actual device multitouch is a separate release gate.
 await kick.hover();await mobile.mouse.down();
 try{await mobile.waitForFunction(()=>Number(document.querySelector('[data-testid="scooter-stage"]').dataset.speed)>2,{},{timeout:25000});}
 finally{await mobile.mouse.up();}
 results.push("mobile-sized pointer control");
 await mobile.screenshot({path:out+"/mobile.png"});
 await mobile.close();await page.close();
 const native=await browser.newPage({viewport:{width:1280,height:800}});
 native.on("pageerror",error=>errors.push(error.message));
 await native.goto(base+"/world?scooter=0");
 await native.getByRole("button",{name:"Explore world",exact:true}).click();
 await native.locator("canvas").waitFor({timeout:45000});
 assert.equal(await native.getByRole("button",{name:"Scootering (experimental)"}).count(),0);
 await native.goto(base+"/world?world-perf-audit=1");
 await native.getByRole("button",{name:"Explore world",exact:true}).click();
 const mount=native.getByRole("button",{name:"Scootering (experimental)"});
 await mount.click({timeout:60000});
 await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="true",{},{timeout:60000});
 // The unified island must instantiate the new wildlife on the same canvas
 // as the native scooter, rather than qualifying the two in separate builds.
 assert.equal(await native.locator("canvas").getAttribute("data-alpine-wildlife"),"6");
 results.push("unified alpine wildlife and native scooter canvas");
 const grindButton=native.getByRole("button",{name:"Hold grind",exact:true});
 await grindButton.hover();await native.mouse.down();
 try{assert.equal(await grindButton.getAttribute("aria-pressed"),"true");}finally{await native.mouse.up();}
 assert.equal(await grindButton.getAttribute("aria-pressed"),"false");
 results.push("native hold/release grind control");
 await native.keyboard.down("w");
 try{await native.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.speed)>.3,{},{timeout:60000});}finally{await native.keyboard.up("w");}
 await native.waitForFunction(()=>{const d=document.querySelector("canvas")?.dataset;return d?.scooterStance==="ride"&&Number.isFinite(Number(d.scooterStepPeakMs))&&Number.isFinite(Number(d.scooterRigPeakMs));},{},{timeout:30000});
 const nativeTiming=await native.locator("canvas").evaluate(c=>({stepPeakMs:c.dataset.scooterStepPeakMs,rigPeakMs:c.dataset.scooterRigPeakMs,frameP95:c.dataset.frameP95,drawCalls:c.dataset.drawCalls}));
 await writeFile(out+"/native-timing.json",JSON.stringify(nativeTiming,null,2));
 await native.waitForFunction(()=>{const d=document.querySelector("canvas")?.dataset;return !!d?.worldPhaseTiming&&Object.values(JSON.parse(d.worldPhaseTiming)).every(p=>p.count>0&&Number.isFinite(p.p95));},{},{timeout:60000});
 const frameEvidence=await native.locator("canvas").evaluate(c=>({phases:JSON.parse(c.dataset.worldPhaseTiming),fps:c.dataset.fps,p95:c.dataset.frameP95,drawCalls:c.dataset.drawCalls,triangles:c.dataset.triangles,dpr:c.dataset.dpr,poses:c.dataset.worldWildlifePoses,skipped:c.dataset.worldWildlifeSkipped}));
 await writeFile(out+"/native-frame-phases.json",JSON.stringify(frameEvidence,null,2));
 const resourceEvidence=await native.locator("canvas").evaluate(c=>JSON.parse(c.dataset.worldResourceCounts));
 assert.ok(Number.isInteger(resourceEvidence.geometries)&&resourceEvidence.geometries>0);
 assert.ok(Number.isInteger(resourceEvidence.textures)&&resourceEvidence.textures>=0);
 assert.equal(await native.locator("canvas").getAttribute("data-coastal-ray-batches"),"4");
 await writeFile(out+"/native-resource-counts.json",JSON.stringify(resourceEvidence,null,2));
 results.push("unified graphics resource counters and coastal batch budget");
 results.push("native CPU frame-phase attribution");
 await native.screenshot({path:out+"/native-scooter.png"});
 await native.locator("canvas").focus();await native.keyboard.down("Space");await native.keyboard.up("Space");
 await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterPhase==="air",{},{timeout:60000});
 await native.waitForFunction(()=>["ground","recover"].includes(document.querySelector("canvas")?.dataset.scooterPhase),{},{timeout:60000});
 results.push("native hop and touchdown");
 await native.getByRole("button",{name:"Dismount",exact:true}).click();
 await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="false",{},{timeout:60000});
 assert.equal(await native.getByLabel("Scooter ride status").count(),0);
 await mount.click();await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="true",{},{timeout:60000});
 assert.equal(await native.getByLabel("Scooter ride status").count(),1);
 await native.getByRole("button",{name:"Trail running",exact:true}).click();
 await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="false",{},{timeout:60000});
 assert.equal(await native.getByLabel("Scooter ride status").count(),0);
 // Wait for a fresh sampled window after each transition, not stale telemetry.
 const lifecycle=[];
 async function snapshotRig(active){
  const before=await native.locator("canvas").getAttribute("data-world-resource-counts");
  await native.waitForFunction(active=>{
   const d=document.querySelector("canvas")?.dataset;
   if(!d?.worldResourceCounts)return false;
   const r=JSON.parse(d.worldResourceCounts);
   return r.scooterRig?.active===active&&r.scooterRig.allocations===1&&r.scooterRig.resident===1;
  },active,{timeout:60000});
  const after=await native.locator("canvas").getAttribute("data-world-resource-counts");
  assert.ok(after);lifecycle.push({active,previous:before,resources:JSON.parse(after)});
 }
 await snapshotRig(0);
 for(let i=0;i<3;i++){
  await mount.click();await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="true",{},{timeout:60000});
  await snapshotRig(1);
  await native.getByRole("button",{name:"Dismount",exact:true}).click();
  await native.waitForFunction(()=>document.querySelector("canvas")?.dataset.scooterMounted==="false",{},{timeout:60000});
  await snapshotRig(0);
 }
 await writeFile(out+"/native-resource-lifecycle.json",JSON.stringify(lifecycle,null,2));
 results.push("native visual pool retains one allocation across repeated browser mounts");
 results.push("native opt-in mount, kick and repeated dismount; explicit flag-off URL hidden; ordinary URL includes scooter");await native.close();
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(out+"/result.json",JSON.stringify({results,errors},null,2));
 await browser.close();
}
