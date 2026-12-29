import {test} from "node:test";
import assert from "node:assert/strict";
import {SCOOTER,TICK,type Course} from "../lib/world/scooter/geometry";
import {LAB_COURSE,labHeight,HALF_FLAT} from "../lib/world/scooter/course";
import {contact,createRide,neutral,step,ScooterSimulation,scooterStance,interpolateRide,carveLimit,pumpRelease,FLOW_TUNING,type Ride} from "../lib/world/scooter/simulation";
import {pushFoot,terrainPushFoot,riderPoint,ridePosture,scooterCameraProfile,solveLimb} from "../lib/world/scooter/pose";
const flat:Course={height:()=>0,rails:[],limit:100};
test("metric geometry and flat contact",()=>{
 assert.equal(SCOOTER.wheelRadius,.06);assert.equal(contact(flat,0,0,0).y,0);
 assert.ok(labHeight(HALF_FLAT+1,0)>0);
});
test("kick adds speed, coast dissipates speed, brake stops",()=>{
 let s=createRide(flat);
 for(let i=0;i<240;i++)s=step(s,{...neutral,kick:true},flat);
 assert.ok(s.speed>1);
 const speed=s.speed;
 for(let i=0;i<120;i++)s=step(s,neutral,flat);
 assert.ok(s.speed<speed&&s.speed>=0);
 for(let i=0;i<240;i++)s=step(s,{...neutral,brake:true},flat);
 assert.equal(s.speed,0);
});
test("ballistic hop and tailwhip return to ground",()=>{
 let s=step(createRide(flat),{...neutral,hop:true},flat);
 let apex=0,airTicks=0;
 while(s.phase==="air"&&airTicks<240){s=step(s,{...neutral,trick:airTicks===0?"whip":null},flat);apex=Math.max(apex,s.y);airTicks++;}
 assert.equal(s.phase,"ground");assert.equal(s.score,250);
 assert.ok(Math.abs(apex-3.15**2/(2*9.81))<.002);
});
test("late whip bails rather than teleporting deck",()=>{
 let s=step(createRide(flat),{...neutral,hop:true},flat);
 for(let i=0;i<65;i++)s=step(s,neutral,flat);
 s=step(s,{...neutral,trick:"whip"},flat);
 for(let i=0;i<25;i++)s=step(s,neutral,flat);
 assert.equal(s.score,0);assert.equal(s.phase,"recover");
});
test("rail requires descending deck crossing, intent and lateral clearance",()=>{
 const r=LAB_COURSE.rails[0];
 const s={...createRide(LAB_COURSE,r.a.x+.048,0),phase:"air" as const,y:r.y-SCOOTER.deckBottom+.005,vy:-2,vz:3};
 const hit=step(s,{...neutral,grind:true},LAB_COURSE);
 assert.equal(hit.phase,"grind");assert.equal(hit.grindStyle,"50-50");assert.equal(hit.score,0);
 assert.equal(step({...s,x:r.a.x},{...neutral,grind:true},LAB_COURSE).phase,"air");
 const board=step({...s,x:r.a.x,yaw:Math.PI/2},{...neutral,grind:true},LAB_COURSE);
 assert.equal(board.grindStyle,"boardslide");
 assert.equal(step({...s,x:s.x+.3},{...neutral,grind:true},LAB_COURSE).phase,"air");
 assert.equal(step(s,neutral,LAB_COURSE).phase,"air");
 const exit=step(hit,{...neutral,hop:true},LAB_COURSE);
 assert.equal(exit.phase,"air");assert.ok(exit.vz>0&&exit.vy>0);assert.equal(exit.score,0);
 let landed=exit;for(let i=0;i<150&&landed.phase==="air";i++)landed=step(landed,neutral,LAB_COURSE);
 assert.equal(landed.phase,"ground");assert.equal(landed.score,100);
});
test("fixed ticks produce identical results across render cadences",()=>{
 const out=[30,60,120].map(fps=>{
  const sim=new ScooterSimulation(flat);
  for(let i=0;i<fps*3;i++)sim.advance(1/fps,{...neutral,kick:i<fps*2,steer:.2});
  return sim.state;
 });
 assert.equal(out[0].tick,360);assert.deepEqual(out[0],out[1]);assert.deepEqual(out[1],out[2]);
});
test("hop pulse buffered across a short frame, reset clears it",()=>{
 const sim=new ScooterSimulation(flat);
 sim.advance(TICK/2,{...neutral,hop:true});assert.equal(sim.state.phase,"ground");
 sim.advance(TICK/2,neutral);assert.equal(sim.state.phase,"air");
 sim.reset();assert.equal(sim.state.phase,"ground");
});
test("seeded stress stays finite",()=>{
 const sim=new ScooterSimulation(LAB_COURSE);let seed=19;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<12000;i++){
  sim.advance(TICK,{...neutral,kick:rand()>.4,brake:rand()>.97,steer:rand()*2-1,hop:rand()>.995,pump:rand()>.7,grind:rand()>.4,trick:rand()>.997?"bar":null});
  assert.ok([sim.state.x,sim.state.y,sim.state.z,sim.state.speed,sim.state.yaw].every(Number.isFinite));
  assert.ok(Math.abs(sim.state.x)<=LAB_COURSE.limit&&Math.abs(sim.state.z)<=LAB_COURSE.limit);
 }
});

test("wheel circle support remains tangent on inclines and curved transitions",()=>{
 for(const grade of [-1,-.45,.3,1]){
  const course:Course={height:(_x,z)=>grade*z,rails:[],limit:100};
  const c=contact(course,0,0,0);
  assert.ok(Math.abs(c.pitch-Math.atan(grade))<.001);
  assert.ok(c.frontError<.001&&c.rearError<.001);
  assert.ok(Math.abs(c.y)<.001);
 }
 for(let x=3;x<5.9;x+=.1){
  const c=contact(LAB_COURSE,x,0,Math.PI/2);
  assert.ok(c.frontError<.001&&c.rearError<.001);
 }
});
test("preload increases takeoff impulse without changing horizontal momentum",()=>{
 const s=createRide(flat);s.speed=3;s.crouch=.8;
 const a=step(s,{...neutral,hop:true},flat);
 const b=step({...s,crouch:0},{...neutral,hop:true},flat);
 assert.ok(a.vy>b.vy);assert.equal(a.vz,b.vz);
});
test("analytic limb solver preserves upper and lower lengths and reports unreachable grips",()=>{
 const a={x:0,y:0,z:0},target={x:0,y:.3,z:.3},pole={x:1,y:0,z:0};
 const r=solveLimb(a,target,pole,.25,.25);
 assert.ok(Math.abs(Math.hypot(r.joint.x,r.joint.y,r.joint.z)-.25)<1e-8);
 assert.ok(Math.abs(Math.hypot(r.end.x-r.joint.x,r.end.y-r.joint.y,r.end.z-r.joint.z)-.25)<1e-8);
 assert.ok(r.reachError<1e-8);
 const long=solveLimb(a,{x:1,y:0,z:0},pole,.25,.25);
 assert.ok(long.reachError>.49&&Number.isFinite(long.joint.y));
});
test("clearing input cancels queued hop on a substep",()=>{
 const sim=new ScooterSimulation(flat);
 sim.advance(TICK/2,{...neutral,hop:true});sim.clearInput();sim.advance(TICK/2,neutral);
 assert.equal(sim.state.phase,"ground");
});

test("course boundary hook applies to ground and airborne travel without moving through a blocked edge",()=>{
 const guarded:Course={...flat,allowsMove:(_from,to)=>to.z<=0};
 const s=createRide(guarded,0,-.002,0);s.speed=3;
 const blocked=step(s,neutral,guarded);
 assert.equal(blocked.z,s.z);assert.equal(blocked.speed,0);
 const airborne=step({...s,phase:"air",y:.5,vy:0,vz:3},neutral,guarded);
 assert.equal(airborne.z,s.z);assert.equal(airborne.vz,0);assert.equal(airborne.phase,"air");
});

test("sloped grind follows rail height, accelerates downhill and slows uphill",()=>{
 const rail={id:"slope",a:{x:0,z:-2},b:{x:0,z:2},y:.9,yEnd:.1,friction:.08};
 const course:Course={...flat,rails:[rail]};
 const initial={...createRide(course,.048,0),phase:"air" as const,y:.5-SCOOTER.deckBottom+.006,vy:-2,vz:3};
 const down=step(initial,{...neutral,grind:true},course);
 const up=step({...initial,vz:-3},{...neutral,grind:true},course);
 assert.equal(down.phase,"grind");assert.equal(up.phase,"grind");
 const d=step(down,neutral,course),u=step(up,neutral,course);
 assert.ok(d.speed>down.speed&&u.speed<up.speed);
 assert.ok(d.y<down.y&&u.y>up.y);assert.equal(d.score,0);
});
test("sequential aerial tricks earn points only after the final landing",()=>{
 let s:Ride={...createRide(flat),phase:"air",y:4,vy:2,vz:3};
 for(let i=0;i<66;i++)s=step(s,{...neutral,trick:i===0?"whip":null},flat);
 assert.equal(s.combo.length,1);assert.equal(s.score,0);
 for(let i=0;i<54;i++)s=step(s,{...neutral,trick:i===0?"bar":null},flat);
 assert.equal(s.combo.length,2);assert.equal(s.score,0);
 for(let i=0;i<180&&s.phase==="air";i++)s=step(s,neutral,flat);
 assert.equal(s.phase,"ground");assert.equal(s.score,500);
});
test("incomplete final trick invalidates a completed combo",()=>{
 let s:Ride={...createRide(flat),phase:"air",y:.06,vy:-2,combo:["whip" as const]};
 s=step(s,{...neutral,trick:"bar"},flat);
 for(let i=0;i<20&&s.phase==="air";i++)s=step(s,neutral,flat);
 assert.equal(s.phase,"recover");assert.equal(s.score,0);
});

test("consecutive taps accelerate and release completes the stroke into riding",()=>{
 const sim=new ScooterSimulation(flat,0,0);let speed=0;
 for(let i=0;i<3;i++){
  sim.advance(TICK,{...neutral,kickPressed:true});
  assert.equal(scooterStance(sim.state),"push");
  for(let j=0;j<70;j++)sim.advance(TICK,neutral);
  assert.equal(scooterStance(sim.state),"ride");assert.ok(sim.state.speed>speed);speed=sim.state.speed;
 }
});
test("held W reaches cruise with both feet planted, then braking cancels pushing",()=>{
 const sim=new ScooterSimulation({...flat,limit:1000},0,0);let cruise=false;
 for(let i=0;i<600;i++){sim.advance(TICK,{...neutral,kick:true});if(sim.state.speed>8&&scooterStance(sim.state)==="ride")cruise=true;}
 assert.ok(cruise);assert.ok(sim.state.speed>8);assert.ok(sim.state.speed<=10);
 sim.advance(TICK,{...neutral,kick:true,brake:true});assert.equal(scooterStance(sim.state),"ride");
});
test("short tap is buffered, blur cancels, and foot path closes exactly on deck",()=>{
 const sim=new ScooterSimulation(flat);sim.advance(TICK/2,{...neutral,kickPressed:true});sim.advance(TICK/2,neutral);assert.equal(scooterStance(sim.state),"push");
 sim.clearInput();assert.equal(scooterStance(sim.state),"ride");
 assert.deepEqual(pushFoot(0),pushFoot(1));assert.ok(pushFoot(.25).y<pushFoot(0).y);
});
test("unchanged ground contact is reused without reducing wheel samples",()=>{
 let samples=0;const course={...flat,height:()=>{samples++;return 0;}};const sim=new ScooterSimulation(course);samples=0;
 for(let i=0;i<120;i++)sim.advance(TICK,{...neutral,kick:true});
 assert.ok(samples<=34*121);assert.ok(sim.state.speed>1);
});

test("presentation interpolation never mutates authoritative physics and resets on phase changes",()=>{
 const a=createRide(flat),b={...a,tick:1,x:2,yaw:Math.PI-.01,wheel:4};const before={...b};
 const v=interpolateRide({...a,yaw:-Math.PI+.01},b,.5);
 assert.equal(v.x,1);assert.equal(v.wheel,2);assert.ok(Math.abs(Math.abs(v.yaw)-Math.PI)<1e-6);assert.deepEqual(b,before);
 const air={...b,phase:"air" as const};assert.equal(interpolateRide(a,air,.5),air);
 const sim=new ScooterSimulation(flat);sim.advance(TICK*1.5,{...neutral,kick:true});const physical=sim.state,render=sim.visualState();assert.ok(render.z<physical.z);assert.equal(sim.state,physical);
 sim.reset();assert.equal(sim.visualState(),sim.state);
});
test("camera profile stays bounded and riding posture reaches planted feet",()=>{
 const slow=scooterCameraProfile(0),fast=scooterCameraProfile(13);assert.ok(fast.distance>slow.distance&&fast.lookAhead>slow.lookAhead&&fast.fovBoost===6&&fast.followRate===10);
 for(const speed of [0,5,13])for(const lean of [-.55,0,.55]){const p=ridePosture(speed,lean,0,null);for(const i of [0,1]){const hip={x:p.hipX+(i===0?-.08:.08),y:p.hipY,z:p.hipZ};const foot={x:0,y:SCOOTER.deckTop+.034,z:i===0?.012:-.145};assert.ok(solveLimb(hip,foot,{x:0,y:0,z:1},.30,.30).reachError<1e-6);}}
});

test("carve steering envelope limits lateral acceleration and tightens at speed",()=>{
 assert.ok(carveLimit(1)>carveLimit(4)&&carveLimit(4)>carveLimit(10));
 for(const v of [2,4,8,13,-8]){
  assert.ok(v*v*Math.tan(carveLimit(v))/SCOOTER.wheelbase<=FLOW_TUNING.lateralAcceleration+1e-9);
  const s={...createRide(flat),speed:v,steer:.55};
  const n=step(s,{...neutral,steer:1},flat);
  assert.ok(Math.abs(n.steer)<=carveLimit(v)+1e-9);
 }
});
test("pump work requires charge and positive curvature, is bounded and direction symmetric",()=>{
 for(const v of [3,6,10]){
  assert.equal(pumpRelease(v,1,0),0);
  assert.equal(pumpRelease(v,1,-.35),0);
  assert.equal(pumpRelease(v,.1,.35),0);
  const d=pumpRelease(v,1,.35);
  assert.ok(d>0&&d<=FLOW_TUNING.maxPumpDelta);
  assert.ok(((v+d)**2-v*v)/2<=FLOW_TUNING.maxPumpWork+1e-9);
  assert.equal(d,pumpRelease(-v,1,.35));
 }
 assert.equal(pumpRelease(13,1,.35),0);
});
test("Shift hold does not supply thrust; release gains work only on a concave transition",()=>{
 const bowl:Course={...flat,height:(_x,z)=>.15*z*z};
 for(const speed of [4,-4]){
  let a={...createRide(bowl,0,0),speed},b={...a};
  for(let i=0;i<36;i++){a=step(a,{...neutral,pump:true},bowl);b=step(b,neutral,bowl);}
  assert.equal(a.speed,b.speed);assert.ok(a.pumpCharge>.9);assert.equal(a.pumpEnergy,0);
  const released=step(a,neutral,bowl),unassisted=step(b,neutral,bowl);
  assert.ok(released.pumpEnergy>0);assert.ok(Math.abs(released.speed)>Math.abs(unassisted.speed));assert.equal(released.pumpCharge,0);
  const coast=step(released,neutral,bowl);assert.equal(coast.pumpEnergy,released.pumpEnergy);
 }
 let s={...createRide(flat),speed:4};
 for(let i=0;i<36;i++)s=step(s,{...neutral,pump:true},flat);
 assert.equal(step(s,neutral,flat).pumpEnergy,0);
 assert.equal(step(s,{...neutral,brake:true},flat).pumpCharge,0);
 assert.equal(step(s,{...neutral,hop:true},flat).pumpCharge,0);
});
test("terrain-aware push foot keeps exact deck endpoints and corrects tilted ground contact",()=>{
 const slope:Course={...flat,height:(x,z)=>.18*z+.12*x};
 for(const yaw of [0,.6,Math.PI/2]){
  const s={...createRide(slope,0,0,yaw),lean:.12,pushActive:true,kickPhase:.25};
  const foot=terrainPushFoot(s,slope.height),w=riderPoint(s,foot);
  assert.ok(Math.abs(w.y-slope.height(w.x,w.z)-.034)<.002);
  assert.ok(Math.abs(foot.y-pushFoot(.25).y)<=.14+1e-9);
  assert.deepEqual(terrainPushFoot({...s,kickPhase:0},slope.height),pushFoot(0));
  assert.deepEqual(terrainPushFoot({...s,kickPhase:1},slope.height),pushFoot(1));
 }
});

test("smooth inclined contact converges with fewer than the legacy bisection height samples",()=>{
 for(const grade of [-.5,-.22,.18,.5]){
  let samples=0;
  const course:Course={...flat,height:(x,z)=>{samples++;return grade*z+.03*x;}};
  const fit=contact(course,.2,.3,0);
  assert.ok(Math.abs(fit.pitch-Math.atan(grade))<.002);
  assert.ok(fit.frontError<.001&&fit.rearError<.001);
  assert.ok(samples<=170,`grade ${grade}: ${samples} height samples`);
 }
});
test("sharp support transitions retain bounded finite contact and wheel clearance",()=>{
 const course:Course={...flat,height:(_x,z)=>z>.1?.25:0};
 for(let z=-.5;z<=.5;z+=.025){
  const c=contact(course,0,z,0);
  assert.ok(Number.isFinite(c.y)&&Number.isFinite(c.pitch)&&Math.abs(c.pitch)<=1.48);
  assert.ok(c.frontError>=-1e-8&&c.rearError>=-1e-8);
 }
});

test("curved transition retains wheel clearance while avoiding repeated bisection probes",()=>{
 for(const z of [.2,.6,1.1,1.6]){
  let samples=0;
  const course:Course={...flat,height:(_x,z)=>{samples++;return .15*z*z;}};
  const c=contact(course,0,z,0);
  assert.ok(samples<=170,`transition ${z}: ${samples} probes`);
  assert.ok(Math.max(c.frontError,c.rearError)<=1e-7);
  assert.ok(Math.abs(c.pitch-Math.atan(.3*z))<.003);
 }
});
