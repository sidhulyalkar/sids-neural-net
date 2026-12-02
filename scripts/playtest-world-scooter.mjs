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
 results.push("keyboard kick");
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
 const kick=mobile.getByRole("button",{name:"Kick",exact:true});
 // Mouse pointer path exercises the same capture handlers used by touch;
 // actual device multitouch is a separate release gate.
 await kick.hover();await mobile.mouse.down();
 try{await mobile.waitForFunction(()=>Number(document.querySelector('[data-testid="scooter-stage"]').dataset.speed)>2,{},{timeout:25000});}
 finally{await mobile.mouse.up();}
 results.push("mobile-sized pointer control");
 await mobile.screenshot({path:out+"/mobile.png"});
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(out+"/result.json",JSON.stringify({results,errors},null,2));
 await browser.close();
}
