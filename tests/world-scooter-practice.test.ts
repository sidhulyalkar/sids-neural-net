import {test} from "node:test";
import assert from "node:assert/strict";
import {createPractice,practiceIds} from "../lib/world/scooter/practice";
import {ScooterSimulation,neutral,step,createRide} from "../lib/world/scooter/simulation";
import {GROVE_HALFPIPE,HALFPIPE_LIP} from "../lib/world/groveHalfpipe";
import {TICK} from "../lib/world/scooter/geometry";
test("all practice locations start on authored support and reset to their own spawn",()=>{
 for(const id of practiceIds){
  const p=createPractice(id),sim=new ScooterSimulation(p.course,p.spawn.x,p.spawn.z,p.spawn.yaw);
  const initial=sim.state;
  sim.advance(.1,{...neutral,kick:true});sim.reset();
  assert.deepEqual(sim.state,initial);
  assert.ok(Number.isFinite(initial.y));
 }
});
test("halfpipe passive traverse climbs and rolls back without turning the rider",()=>{
 const p=createPractice("halfpipe");
 let ride=createRide(p.course,0,0,Math.PI/2);ride.speed=5;
 let high=ride.y,furthest=0,rolled=false;
 for(let i=0;i<600;i++){
  ride=step(ride,neutral,p.course);
  high=Math.max(high,ride.y);furthest=Math.max(furthest,ride.x);
  assert.ok(Number.isFinite(ride.y));
  assert.ok(Math.abs(ride.yaw-Math.PI/2)<1e-8);
  if(ride.speed<-.2){rolled=true;break;}
 }
 assert.ok(high>GROVE_HALFPIPE.baseY+.35);
 assert.ok(furthest<HALFPIPE_LIP);
 assert.ok(rolled);
});
test("spine ride ascends shared geometry under player propulsion",()=>{
 const p=createPractice("spine");
 let s=createRide(p.course,0,-3,0);s.speed=4;
 const start=s.y;let top=start;
 for(let i=0;i<300;i++){s=step(s,{...neutral,kick:true},p.course);top=Math.max(top,s.y);}
 assert.ok(top>start+.4);
});
test("practice switching leaves independent simulation and no carried score",()=>{
 const lab=createPractice("lab"),pipe=createPractice("halfpipe");
 const a=new ScooterSimulation(lab.course),b=new ScooterSimulation(pipe.course,0,0,Math.PI/2);
 a.state.score=200;a.advance(TICK,{...neutral,hop:true});
 assert.equal(b.state.score,0);assert.equal(b.state.phase,"ground");
});
