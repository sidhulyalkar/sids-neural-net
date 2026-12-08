// Walks into the arcade cavern with ordinary controls and checks the Auditory Cortex poster run:
// all thirteen stills load into WebGL, standing at a poster offers it, and opening it shows the dialog.
//   PLAYWRIGHT_MODULE_ROOT=<dir with playwright> WORLD_BASE_URL=http://127.0.0.1:3000/world node scripts/playtest-arcade-lineup-posters.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
const root=process.env.PLAYWRIGHT_MODULE_ROOT;
if(!root)throw Error("PLAYWRIGHT_MODULE_ROOT required");
const req=createRequire(path.join(root,"package.json"));
let chromium;try{({chromium}=req("playwright"));}catch{({chromium}=req("playwright-core"));}
const base=process.env.WORLD_BASE_URL??"http://127.0.0.1:3000/world";
const out=process.env.WORLD_AUDIT_DIR??"artifacts/world/arcade-lineup-posters";
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.WORLD_CHROMIUM_PATH||undefined,
 args:["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const errors=[],evidence={};
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.on("pageerror",e=>errors.push(String(e)));
page.on("console",m=>{if(m.type()==="error"&&/shader|WebGL|lineup/i.test(m.text()))errors.push(m.text());});
const data=()=>page.locator("canvas").evaluate(el=>({...el.dataset}));
const move=async(key,axis,limit,greater)=>{
 await page.keyboard.down(key);
 try{
  await page.waitForFunction(({axis,limit,greater})=>{
   const pos=(document.querySelector("canvas")?.dataset.player??"").split(",").map(Number);
   return greater?pos[axis]>=limit:pos[axis]<=limit;
  },{axis,limit,greater},{timeout:110000});
 }finally{await page.keyboard.up(key);}
};
try{
 await page.goto(base);
 await page.getByRole("button",{name:"Explore world",exact:true}).click({timeout:120000});
 await page.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.drawCalls)>0,null,{timeout:45000});
 assert.equal((await data()).arcadeLineupPosters,"13","thirteen poster slots mount");
 await page.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.arcadeLineupPostersLoaded)>=13,null,{timeout:60000});
 await page.getByRole("button",{name:"Open navigation menu"}).click();
 await page.getByRole("button",{name:/08 Arcade cavern Play my games/}).click();
 await page.waitForFunction(()=>{const d=document.querySelector("canvas")?.dataset;
  return d?.caveLayer==="surface"&&d.arcadeTrailStage==="entrance";},null,{timeout:14000});
 await page.locator("canvas").focus();
 await move("w",1,-78.6,true);
 // Look left, along the poster run.
 await page.mouse.move(700,430);await page.mouse.down();
 await page.mouse.move(980,440,{steps:6});await page.mouse.up();
 await page.waitForTimeout(700);
 await page.screenshot({path:path.join(out,"01-poster-run-from-entrance.png")});
 // Step toward the wall until a poster is on offer.
 await page.keyboard.down("w");
 try{
  await page.waitForFunction(()=>(document.querySelector("canvas")?.dataset.arcadeLineupPoster??"").startsWith("lineup-poster:"),null,{timeout:20000});
 }finally{await page.keyboard.up("w");}
 await page.waitForTimeout(500);
 evidence.offered=(await data()).arcadeLineupPoster;
 await page.screenshot({path:path.join(out,"02-at-the-wall.png")});
 const year=evidence.offered.slice("lineup-poster:".length);
 const prompt=page.getByRole("button",{name:new RegExp(year)}).first();
 await prompt.click();
 const dialog=page.getByRole("dialog");
 await dialog.getByRole("heading").first().waitFor({timeout:5000});
 evidence.dialog=await dialog.getByRole("heading").first().textContent();
 assert.ok(await dialog.getByRole("link",{name:"Open the flyer"}).getAttribute("href")===`/lineups#y${year}`);
 await page.waitForTimeout(800);
 await page.screenshot({path:path.join(out,"03-poster-dialog.png")});
 await dialog.getByRole("button",{name:"Next year"}).click().catch(()=>{});
 await page.waitForTimeout(500);
 evidence.next=await dialog.getByRole("heading").first().textContent();
 assert.deepEqual(errors,[]);
 console.log("ARCADE LINEUP POSTERS PASS",JSON.stringify(evidence));
}catch(error){
 try{await page.screenshot({path:path.join(out,"failure.png")});}catch{/* closed */}
 console.error("ARCADE LINEUP POSTERS FAIL",String(error),JSON.stringify({evidence,errors}));
 process.exitCode=1;
}finally{await browser.close();}
