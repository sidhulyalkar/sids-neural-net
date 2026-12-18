import test from 'node:test';
import assert from 'node:assert/strict';
import {COASTAL_RAY_COUNT,coastalRaySample} from '../lib/world/coastalRays';
import {isWater,SEA_SURFACE,seaFloorHeight} from '../lib/world/model';
import {GROVE_HALFPIPE as H,HALFPIPE_EDGE,HALFPIPE_GRIND_END_MARGIN,groveHalfpipeSurface} from '../lib/world/groveHalfpipe';
import {SKATE_PARK_RAILS} from '../lib/world/skatepark';
import {discGolfCourseClearance} from '../lib/world/discGolf';
import {skimBeachClearance} from '../lib/world/skimboarding';
import {groundHeight,stepTravel,type Travel} from '../lib/world/activities';
test('coastal manta routes stay underwater and above seabed, with northeast and skate-coast groups',()=>{
 for(let i=0;i<COASTAL_RAY_COUNT;i++)for(let t=0;t<90;t+=.25){
  const p=coastalRaySample(i,t);
  assert.ok(isWater(p));assert.ok(p.y<SEA_SURFACE-.6);assert.ok(p.y>seaFloorHeight(p.x,p.z)+.4);
  assert.ok(Number.isFinite(p.yaw));
  if(i<3)assert.ok(p.x>58&&p.z>=60);else assert.ok(p.x<H.center.x-HALFPIPE_EDGE);
 }
});
test('coping is three times the original length with fixed end clearance',()=>{
 const rails=SKATE_PARK_RAILS.filter(r=>r.id.startsWith('halfpipe-coping'));
 assert.equal(rails.length,2);
 for(const r of rails)assert.ok(Math.abs(Math.hypot(r.a.x-r.b.x,r.a.z-r.b.z)-16.8)<1e-8);
 assert.ok(Math.abs(HALFPIPE_GRIND_END_MARGIN*16.8-.78)<1e-8);
});
test('land access ramp clears sport routes and supports travel to the deck',()=>{
 for(let x=H.center.x+HALFPIPE_EDGE;x<=H.center.x+HALFPIPE_EDGE+H.accessLength;x+=.1){
  const p={x,z:H.center.z};assert.equal(isWater(p),false);
  assert.equal(skimBeachClearance(p),false);assert.equal(discGolfCourseClearance(p,1),false);
  assert.equal(groundHeight(p),groveHalfpipeSurface(p));
 }
 let t:Travel={point:{x:H.center.x+HALFPIPE_EDGE+H.accessLength-.1,z:H.center.z},heading:{x:-1,z:0},speed:0};
 for(let i=0;i<180;i++)t=stepTravel(t,{x:-1,z:0},1/60,'run',[],false,null,0,groundHeight,false,groundHeight(t.point));
 assert.ok(t.point.x<H.center.x+HALFPIPE_EDGE-.5);
});
