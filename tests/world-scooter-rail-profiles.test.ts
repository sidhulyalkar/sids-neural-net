import {test} from "node:test";
import assert from "node:assert/strict";
import {SKATE_PARK_RAILS} from "../lib/world/skatepark";
import {groundHeight} from "../lib/world/activities";
import {groveRailRenderProfile,cylinderTopBound,parallelGrindClearance} from "../lib/world/scooter/railProfiles";
test("rendered rail timber and cap have separate radii and shared endpoint heights",()=>{
 for(const r of SKATE_PARK_RAILS.filter(r=>!r.id.startsWith("halfpipe-coping-"))){
  const p=groveRailRenderProfile(r,groundHeight);
  assert.equal(p.beam.a.y,groundHeight(r.a)+r.lift);
  assert.equal(p.beam.b.y,groundHeight(r.b)+(r.liftEnd??r.lift));
  assert.equal(p.cap.radius,.023);
  assert.ok(cylinderTopBound(p.beam,.5)>cylinderTopBound(p.cap,.5),"timber, not recessed cap, sets conservative top envelope: "+r.id);
  assert.equal(parallelGrindClearance(p.beam.radius).possible,false,r.id);
 }
});
test("narrow lab rail has lateral room but broad native timber does not",()=>{
 assert.equal(parallelGrindClearance(.022,1).possible,true);
 assert.equal(parallelGrindClearance(.085).possible,false);
 const slope={a:{x:0,y:1,z:0},b:{x:0,y:2,z:2},radius:.1};
 assert.ok(Math.abs(cylinderTopBound(slope,.5)-(1.5+.1*Math.sqrt(1.25)))<1e-10);
});
