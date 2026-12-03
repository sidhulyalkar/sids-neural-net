import {test} from "node:test";
import assert from "node:assert/strict";
import {createIslandScooterCourse,scooterDrySupport} from "../lib/world/scooter/islandCourse";
import {isWater} from "../lib/world/model";
import {GROVE_HALFPIPE,groveHalfpipeSurface,HALFPIPE_LIP} from "../lib/world/groveHalfpipe";
import {GROVE_SPINE,groveSpineSurface} from "../lib/world/groveSpine";
import {contact,createRide,neutral,step} from "../lib/world/scooter/simulation";
test("scooter adapter reads current halfpipe and spine surface without changing authored geometry",()=>{
 const pipe=createIslandScooterCourse(GROVE_HALFPIPE.center);
 for(const x of [0,1,2,3,4]){
  const p={x:GROVE_HALFPIPE.center.x+x,z:GROVE_HALFPIPE.center.z};
  assert.ok(Math.abs(pipe.height(x,0)-groveHalfpipeSurface(p)!)<1e-8);
  const fit=contact(pipe,x,0,Math.PI/2);
  assert.ok(fit.frontError<.002&&fit.rearError<.002);
 }
 const spine=createIslandScooterCourse(GROVE_SPINE.center);
 assert.equal(spine.height(0,0),groveSpineSurface(GROVE_SPINE.center));
 assert.equal(pipe.rails.length,0);
});
test("shared halfpipe fascia prevents a scooter path from entering elevated side walls",()=>{
 const pipe=createIslandScooterCourse(GROVE_HALFPIPE.center);
 // Choose a genuinely elevated fascia, not the low roll-in shoulder.
 const x=GROVE_HALFPIPE.flatHalf+2.3;
 const from={x,z:GROVE_HALFPIPE.halfWidth+1};
 const to={x,z:GROVE_HALFPIPE.halfWidth-.1};
 assert.equal(pipe.allowsMove!(from,to,GROVE_HALFPIPE.baseY,false),false);
 assert.ok(HALFPIPE_LIP>GROVE_HALFPIPE.flatHalf);
});
test("world scale and injected support are explicit",()=>{
 const course=createIslandScooterCourse({x:10,z:20},{scale:2,support:p=>p.x+p.z});
 assert.equal(course.height(1,2),18);
 const s=createRide(course,0,0,0);
 assert.ok(Number.isFinite(step(s,neutral,course).y));
});

test("expanded waterfront halfpipe is dry authored support even over geographic water",()=>{
 const h=GROVE_HALFPIPE,course=createIslandScooterCourse(h.center,{limit:14});
 let waterDeck=0;
 for(const x of [-1,0,1])for(const z of [-6,0,6]){
  const p={x:h.center.x+x,z:h.center.z+z};
  if(isWater(p))waterDeck++;
  assert.ok(scooterDrySupport(p));
  assert.equal(course.height(x,z),h.baseY);
  assert.equal(course.allowsMove!({x,z},{x:x+.01,z},h.baseY,false),true);
 }
 assert.ok(waterDeck>0,"test must cover geographic water below the pipe");
 const sea={x:h.center.x-25,z:h.center.z};assert.equal(isWater(sea),true);assert.equal(scooterDrySupport(sea),false);
 assert.equal(course.allowsMove!({x:0,z:0},{x:-25,z:0},h.baseY,true),false);
});

test("explicit coping adapter uses exposed metal top and captures only clear descending boardslides",()=>{
 const h=GROVE_HALFPIPE,course=createIslandScooterCourse(h.center,{limit:14,coping:true});
 assert.equal(course.rails.length,2);
 const r=course.rails[1],x=r.a.x,z=0;
 assert.ok(Math.abs(r.y-(h.baseY+h.height+.11))<1e-9);
 const initial={...createRide(course,x,z,Math.PI/2),phase:"air" as const,y:r.y-.035+.005,pitch:0,lean:0,vy:-2,vx:0,vz:3};
 const hit=step(initial,{...neutral,grind:true},course);
 assert.equal(hit.phase,"grind");assert.equal(hit.grindStyle,"boardslide");assert.equal(hit.rail?.id,r.id);
 assert.equal(step({...initial,yaw:0},{...neutral,grind:true},course).phase,"air");
 assert.equal(step({...initial,x:x+.06},{...neutral,grind:true},course).phase,"air");
 assert.equal(step(initial,neutral,course).phase,"air");
 assert.equal(step({...initial,vy:2},{...neutral,grind:true},course).phase,"air");
 const end=step({...initial,z:r.b.z-.2},{...neutral,grind:true},course);assert.notEqual(end.phase,"grind");
 const slide=step(hit,neutral,course);assert.equal(slide.phase,"grind");assert.ok(slide.z>hit.z&&slide.speed<hit.speed);
 const exit=step(slide,{...neutral,hop:true},course);assert.equal(exit.phase,"air");assert.ok(exit.vz>0&&exit.vy>0);assert.equal(exit.score,0);
});

test("coping rejects insufficient wheel clearance and obstructed rail travel",()=>{
 const h=GROVE_HALFPIPE,course=createIslandScooterCourse(h.center,{limit:14,coping:true});
 const r=course.rails[1],x=r.a.x,z=0;
 const initial={...createRide(course,x,z,Math.PI/2),phase:"air" as const,y:r.y-.035+.005,pitch:0,lean:0,vy:-2,vx:0,vz:3};
 const blocked={...course,height:(a:number,b:number)=>Math.abs(a-x)>.15?r.y:course.height(a,b)};
 assert.notEqual(step(initial,{...neutral,grind:true},blocked).phase,"grind");
 const hit=step(initial,{...neutral,grind:true},course);
 assert.equal(hit.phase,"grind");
 const stop=step(hit,neutral,{...course,allowsMove:()=>false});
 assert.equal(stop.phase,"air");assert.equal(stop.grindCredit,0);assert.equal(stop.x,hit.x);assert.equal(stop.z,hit.z);
});
