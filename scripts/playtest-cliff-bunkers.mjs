import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";

/**
 * Walks both cliff bunkers the way a visitor would: arrive on the cliff top
 * (?bunker=<id>), take the "Grab vine · swing down" prompt, ride the vine
 * swing into the room, walk to an exhibit with ordinary keys, open it, then
 * walk back out of the tunnel and swing up. Screenshots land in
 * WORLD_AUDIT_DIR.
 */
const root=process.env.PLAYWRIGHT_MODULE_ROOT;
if(!root)throw Error("PLAYWRIGHT_MODULE_ROOT required");
const {chromium}=createRequire(path.join(root,"package.json"))("playwright");
const base=(process.env.WORLD_BASE_URL??"http://127.0.0.1:3000/world").replace(/\/$/,"");
const out=process.env.WORLD_AUDIT_DIR??"artifacts/world/cliff-bunkers";
fs.mkdirSync(out,{recursive:true});
const errors=[];
const evidence={};
const browser=await chromium.launch({headless:true,executablePath:process.env.WORLD_CHROMIUM_PATH,
  args:["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});

const data=(page,key)=>page.evaluate(k=>document.querySelector("canvas")?.dataset[k]??null,key);
const player=async page=>{const [x,z]=(await data(page,"player")).split(",").map(Number);return {x,z};};
const shot=(page,name)=>page.screenshot({path:path.join(out,name)});

async function waitForPlayerMotion(page,start,timeout=8000){
  try{
    await page.waitForFunction(origin=>{
      const raw=document.querySelector("canvas")?.dataset.player;
      if(!raw)return false;
      const [x,z]=raw.split(",").map(Number);
      return Math.hypot(x-origin.x,z-origin.z)>.06;
    },start,{timeout,polling:"raf"});
    return true;
  }catch{
    return false;
  }
}
async function waitForRest(page){
  await page.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.speed)===0,null,{timeout:8000,polling:"raf"});
}
async function waitForDiscovery(page,until,timeout=4000){
  if(!until)return true;
  const deadline=Date.now()+timeout;
  while(Date.now()<deadline){
    if(await until())return true;
    await page.waitForTimeout(80);
  }
  return until();
}
async function calibrate(page){
  // Key -> world direction, measured, so steering never assumes a camera convention.
  // Each axis is measured both ways, so a wall on one side cannot hide it.
  // Software WebGL can take longer than 260 ms to produce a frame, so wait for
  // actual rendered movement instead of sampling displacement on a short timer.
  const move=async key=>{
    const a=await player(page);
    await page.keyboard.down(key);
    await waitForPlayerMotion(page,a);
    await page.keyboard.up(key);
    await waitForRest(page);
    const b=await player(page);
    return {x:b.x-a.x,z:b.z-a.z};
  };
  const dirs={};
  for(const [key,back] of [["w","s"],["a","d"]]){
    const f=await move(key),r=await move(back);
    const v={x:f.x-r.x,z:f.z-r.z},len=Math.hypot(v.x,v.z);
    assert.ok(len>.05,`Could not measure ${key}/${back} walking direction`);
    dirs[key]={x:v.x/len,z:v.z/len};
  }
  return dirs;
}
async function walkTo(page,dirs,target,until){
  for(let i=0;i<60;i++){
    if(until&&await until())return true;
    const p=await player(page);
    const dx=target.x-p.x,dz=target.z-p.z;
    if(Math.hypot(dx,dz)<.25)return waitForDiscovery(page,until);
    const f=dx*dirs.w.x+dz*dirs.w.z,l=dx*dirs.a.x+dz*dirs.a.z;
    const keys=[];
    if(Math.abs(f)>.12)keys.push(f>0?"w":"s");
    if(Math.abs(l)>.12)keys.push(l>0?"a":"d");
    for(const k of keys)await page.keyboard.down(k);
    const stepDeadline=Date.now()+8000;
    while(Date.now()<stepDeadline){
      if(until&&await until())break;
      const now=await player(page);
      const moved=Math.hypot(now.x-p.x,now.z-p.z);
      const remain=Math.hypot(target.x-now.x,target.z-now.z);
      if(remain<.25|| (moved>.06 && remain<Math.hypot(dx,dz)))break;
      await page.waitForTimeout(50);
    }
    for(const k of keys)await page.keyboard.up(k);
    await waitForRest(page);
  }
  if(until)return waitForDiscovery(page,until);
  const p=await player(page);
  return Math.hypot(target.x-p.x,target.z-p.z)<.25;
}
async function prompt(page,text){
  const button=page.locator("button",{hasText:text}).first();
  await button.waitFor({state:"visible",timeout:20000});
  await button.click();
}

// The 4.2-second vine swing uses a capped simulation delta (<=.1 s/frame).
// On software WebGL, wall time can therefore be much longer. Allow progress,
// not a silent stall: record monotonic phase movement and a hard deadline.
async function waitForSwing(page,phase,terminal){
  const start=Date.now(), deadline=start+120000;
  let previous=phase==="down"?0:1,lastAdvance=start;
  const samples=[];
  while(Date.now()<deadline){
    const state=await page.locator("canvas").evaluate(c=>({
      phase:c.dataset.bunkerPhase, progress:Number(c.dataset.bunkerProgress),
      fps:c.dataset.fps, player:c.dataset.player,
    }));
    if(state.phase===terminal)return {wallMs:Date.now()-start,samples};
    assert.equal(state.phase,phase,"Unexpected swing transition: "+JSON.stringify(state));
    assert.ok(Number.isFinite(state.progress)&&state.progress>=0&&state.progress<=1);
    const advance=phase==="down"?state.progress-previous:previous-state.progress;
    assert.ok(advance>=-.002,"Swing progress reversed");
    if(advance>.002){previous=state.progress;lastAdvance=Date.now();samples.push({ms:lastAdvance-start,...state});}
    assert.ok(Date.now()-lastAdvance<15000,"Swing stalled: "+JSON.stringify({state,samples}));
    await page.waitForTimeout(350);
  }
  assert.fail("Swing exceeded 120s: "+JSON.stringify(samples));
}

async function visit(page,id,exhibit){
  await page.goto(base+"?bunker="+id+"&wildlens=1",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.drawCalls)>0,null,{timeout:120000});
  await page.waitForFunction(k=>document.querySelector("canvas")?.dataset.bunkerDiscovery==="bunker:"+k,id,{timeout:60000});
  await page.waitForTimeout(900);
  await shot(page,`${id}-01-cliff-top.png`);
  await prompt(page,"swing down");
  await page.waitForFunction(()=>document.querySelector("canvas")?.dataset.bunkerPhase==="down",null,{timeout:10000});
  await page.waitForFunction(()=>Number(document.querySelector("canvas")?.dataset.bunkerProgress)>.55,null,{timeout:20000});
  await shot(page,`${id}-02-vine-swing.png`);
  const descent=await waitForSwing(page,"down","inside");
  await page.waitForTimeout(1400);
  await shot(page,`${id}-03-inside.png`);
  const camera=page.getByRole("group",{name:"WildLens alpine pilot"}).getByRole("button",{name:"Camera",exact:true});
  assert.ok(!(await camera.isVisible()) || !(await camera.isEnabled()),"WildLens cannot open inside a bunker");
  assert.notEqual(await data(page,"wildlensActive"),"true","WildLens lens remains inactive inside bunker");
  const label=await page.locator("p",{hasText:exhibit.room}).first().isVisible();
  assert.ok(label,"location label names the room");
  const dirs=await calibrate(page);
  // Neighboring lockers sit closer than the read radius, and a lagged camera
  // can gaze the next locker after the walk stops. Stand on this exhibit's
  // view and wait until its own prompt is the one on screen.
  const promptButton=page.locator("button",{hasText:exhibit.prompt}).first();
  let settled=false;
  for(let attempt=0;attempt<4&&!settled;attempt++){
    const reached=await walkTo(page,dirs,exhibit.view);
    assert.ok(reached,`walked to ${exhibit.id} view; at ${await data(page,"player")}`);
    await waitForRest(page);
    try{
      await page.waitForFunction(expected=>{
        const discovery=document.querySelector("canvas")?.dataset.bunkerDiscovery;
        const button=[...document.querySelectorAll("button")].find(b=>b.textContent?.includes(expected));
        return discovery&&button&&getComputedStyle(button).visibility!=="hidden"&&button.getClientRects().length>0;
      },exhibit.prompt,{timeout:8000,polling:"raf"});
      settled=(await data(page,"bunkerDiscovery"))===exhibit.id&&await promptButton.isVisible();
    }catch{
      settled=false;
    }
  }
  assert.ok(settled,`stood at ${exhibit.id}; discovery is ${await data(page,"bunkerDiscovery")} at ${await data(page,"player")}`);
  await shot(page,`${id}-04-at-exhibit.png`);
  await prompt(page,exhibit.prompt);
  await page.getByRole("heading",{name:exhibit.title}).waitFor({timeout:10000});
  await page.waitForTimeout(400);
  await shot(page,`${id}-05-dialog.png`);
  evidence[id]={exhibit:exhibit.id,dialog:exhibit.title,descent};
  await page.getByRole("button",{name:"Back to the room"}).click();
  await page.waitForTimeout(300);
  // Turn round and look at the room from the far end.
  await page.mouse.move(700,450);await page.mouse.down();await page.mouse.move(1000,450,{steps:6});await page.mouse.up();
  await page.waitForTimeout(500);
  await shot(page,`${id}-06-room-view.png`);
  // Out through the doorway; the prompt offers the vine. The drag turned the camera: re-measure the keys.
  const turned=await calibrate(page);
  const exitTarget={x:exhibit.door.x,z:exhibit.door.z};
  const atDoor=await walkTo(page,turned,exitTarget,async()=>(await data(page,"bunkerDiscovery"))==="bunker-exit:"+id);
  assert.ok(atDoor,`the doorway offers the vine swing up (at ${await data(page,"player")}, offered ${await data(page,"bunkerDiscovery")})`);
  await prompt(page,"swing up");
  await page.waitForFunction(()=>document.querySelector("canvas")?.dataset.bunkerPhase==="up",null,{timeout:10000});
  evidence[id].ascent=await waitForSwing(page,"up","outside");
  await page.waitForTimeout(700);
  assert.equal(await data(page,"caveLayer"),"surface");
  await camera.waitFor({state:"visible",timeout:15000});
  await page.waitForFunction(()=>{const group=document.querySelector('[aria-label="WildLens alpine pilot"]');return Array.from(group?.querySelectorAll("button")??[]).some(b=>b.textContent?.trim()==="Camera"&&!b.disabled);},null,{timeout:15000});
  await shot(page,`${id}-07-back-on-top.png`);
}

try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on("pageerror",e=>{errors.push(e.message);console.error("PAGE ERROR",e.message);});
  // Room geometry comes from the shared module so the walk targets track any layout change.
  const {CLIFF_BUNKERS,listeningRoomPosterSlots,lockerRoomLayout}=await import(path.resolve("lib/world/cliffBunkers.ts"));
  const music=CLIFF_BUNKERS.find(b=>b.id==="listening-room");
  const sports=CLIFF_BUNKERS.find(b=>b.id==="locker-room");
  const poster=listeningRoomPosterSlots(music)[0];
  const skiLocker=lockerRoomLayout(sports).lockers[3];
  await visit(page,"listening-room",{room:"Listening Room",id:poster.id,view:poster.view,
    prompt:"Stoppage Time Tapes",title:"Stoppage Time Tapes",door:{x:music.room.x0+.5,z:music.z}});
  assert.equal(await data(page,"bunkerPostersLoaded"),"13");
  await visit(page,"locker-room",{room:"Locker Room",id:"locker:skiing",view:skiLocker.view,
    prompt:"Skiing",title:"Skiing",door:{x:sports.room.x0+.5,z:sports.z}});
  assert.equal(await data(page,"bunkerBannersLoaded"),"3");
  // The jointed granite face stays a light mesh.
  evidence.cliffTriangles=Number(await data(page,"cliffTriangles"));
  assert.ok(evidence.cliffTriangles>2000&&evidence.cliffTriangles<40000,`cliff triangles ${evidence.cliffTriangles}`);
  assert.deepEqual(errors,[]);
  console.log("CLIFF BUNKERS PASS",JSON.stringify(evidence));
}catch(error){
  console.error("CLIFF BUNKERS FAIL",error);
  process.exitCode=1;
}finally{
  fs.writeFileSync(path.join(out,"trace.json"),JSON.stringify({evidence,errors},null,2)+"\n");
  await browser.close();
}
