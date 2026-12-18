import {test} from "node:test";
import assert from "node:assert/strict";
import {createIslandScooterCourse} from "../lib/world/scooter/islandCourse";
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
