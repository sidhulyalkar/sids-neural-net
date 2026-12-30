import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=process.env.PLAYWRIGHT_MODULE_ROOT;
if(!root)throw Error('Set PLAYWRIGHT_MODULE_ROOT');
const {chromium}=createRequire(path.join(root,'package.json'))('playwright');
const out='artifacts/wildlens-budget';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.WORLD_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(90000);
const report={scenario:'Isolated reproduction of world smoke final disc-golf-exit pose; preceding sports cases not repeated',errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
try{
 await page.goto((process.env.WORLD_BASE_URL||'http://127.0.0.1:3000')+'/world?world-render-audit=1');
 await page.getByRole('button',{name:'Explore world',exact:true}).click();
 await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.drawCalls)>0);
 await page.getByRole('button',{name:'Show sport shortcuts'}).click();
 await page.getByRole('button',{name:'Disc golf',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfPhase==='ready');
 const hud=page.getByRole('complementary',{name:'Disc golf controls'});
 await hud.getByRole('button',{name:'Space · Throw'}).click();
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfLastShot==='accepted');
 await hud.getByRole('button',{name:'Leave disc golf'}).click();
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.discGolfPhase==='off');
 const frame=Number(await page.locator('canvas').getAttribute('data-render-audit-frame'));
 await page.waitForFunction(f=>Number(document.querySelector('canvas')?.dataset.renderAuditFrame)>=f+2,frame);
 report.current=await page.locator('canvas').evaluate(c=>({calls:Number(c.dataset.renderAuditCalls),groups:JSON.parse(c.dataset.renderAuditGroups),player:c.dataset.player,triangles:c.dataset.triangles,dpr:c.dataset.dpr}));
 await page.screenshot({path:out+'/post-disc-golf-exit.png'});
 assert.ok(report.current.calls<100,`Draw budget exceeded: ${report.current.calls}`);
 assert.deepEqual(report.errors,[]);report.passed=true;
 console.log(JSON.stringify(report,null,2));
}catch(error){report.failure=String(error);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}
finally{await writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();}
