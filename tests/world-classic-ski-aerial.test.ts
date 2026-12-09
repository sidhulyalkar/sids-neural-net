import assert from "node:assert/strict";
import test from "node:test";
import {
  advanceClassicSkiSpin,beginClassicSkiAir,classicSkiDisplayYaw,
  initialClassicSkiSpin,queueClassicSkiSpin,SKI_TRICK_HOP_SPEED,SKI_ORDINARY_HOP_SPEED,SKI_ROTATION_CLEARANCE,
} from "../lib/world/ski/classicAerial";
import {stepAirborne} from "../lib/world/activities";

const simulate=(degrees:-360|-180|180|360,frames=20)=>{
 let state=queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),degrees);
 for(let i=0;i<frames;i++)state=advanceClassicSkiSpin(state,.05,true);
 return advanceClassicSkiSpin(state,.05,false);
};
test("left/right 180 lands facing switch; 360 returns original stance",()=>{
 for(const direction of [-1,1] as const){
  for(const size of [180,360] as const){
   const landed=simulate((size*direction) as -360|-180|180|360);
   assert.equal(landed.landing,"clean");
   assert.equal(landed.stance,size===180?180:0);
   assert.equal(landed.completed,1);
   assert.equal(landed.serial,1);
   assert.equal(landed.targetDegrees,0);
  }
 }
});
test("two same-direction 180s combine into a genuine 360",()=>{
 let state=beginClassicSkiAir(initialClassicSkiSpin());
 state=queueClassicSkiSpin(state,180);
 state=queueClassicSkiSpin(state,180);
 assert.equal(state.targetDegrees,360);
 for(let i=0;i<20;i++)state=advanceClassicSkiSpin(state,.05,true);
 state=advanceClassicSkiSpin(state,.05,false);
 assert.equal(state.landing,"clean");
 assert.equal(state.stance,0);
});
test("short landings do not award rotations or fake switch stance",()=>{
 let state=queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),360);
 state=advanceClassicSkiSpin(state,.05,true);
 state=advanceClassicSkiSpin(state,.05,false);
 assert.equal(state.landing,"short");
 assert.equal(state.completed,0);
 assert.equal(state.failed,1);
 assert.equal(state.stance,0);
});
test("unsuccessful mountain landing never earns a clean spin",()=>{
 let state=queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),180);
 for(let i=0;i<15;i++)state=advanceClassicSkiSpin(state,.05,true);
 state=advanceClassicSkiSpin(state,.05,false,false);
 assert.equal(state.landing,"missed");
 assert.equal(state.completed,0);
});
test("opposing commands are ignored; repeats bounded to two revolutions",()=>{
 let state=queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),180);
 assert.equal(queueClassicSkiSpin(state,-180),state);
 state=queueClassicSkiSpin(state,360);
 state=queueClassicSkiSpin(state,180);
 state=queueClassicSkiSpin(state,180);
 assert.equal(state.targetDegrees,720);
 assert.equal(queueClassicSkiSpin(state,360),state);
});
test("spin changes the render heading, not the trajectory",()=>{
 let state=queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),-180);
 state=advanceClassicSkiSpin(state,.05,true);
 assert.equal(classicSkiDisplayYaw(state),-21*Math.PI/180);
 const idle=advanceClassicSkiSpin(initialClassicSkiSpin(),.05,false);
 assert.equal(classicSkiDisplayYaw(idle),0);
 assert.equal(idle.serial,0);
});
test("180 switch can transition back to forward with a second 180",()=>{
 let state=simulate(180);
 state=queueClassicSkiSpin(beginClassicSkiAir(state),-180);
 for(let i=0;i<10;i++)state=advanceClassicSkiSpin(state,.05,true);
 state=advanceClassicSkiSpin(state,.05,false);
 assert.equal(state.stance,0);
 assert.equal(state.completed,2);
});

const held=(spin:number,flip:number,seconds:number,hz=60)=>{
 let s=initialClassicSkiSpin();
 for(let i=0;i<Math.round(seconds*hz);i++)s=advanceClassicSkiSpin(s,1/hz,true,true,{spin,flip});
 return s;
};
test("held input scales with time and is identical at 30/60/120 Hz",()=>{
 for(const hz of [30,60,120]){
  assert.ok(Math.abs(held(1,0,.5,hz).rotationDegrees-held(1,0,.5,60).rotationDegrees)<1e-8);
  assert.ok(Math.abs(held(0,-1,.5,hz).flipDegrees-held(0,-1,.5,60).flipDegrees)<1e-8);
 }
});
test("release decelerates smoothly and opposing input reverses without snapping",()=>{
 const s=held(1,1,.25);
 const stopped=advanceClassicSkiSpin(s,.05,true);
 assert.ok(stopped.spinVelocity>0&&stopped.spinVelocity<s.spinVelocity);
 assert.ok(stopped.rotationDegrees>s.rotationDegrees);
 let reversed=stopped;
 for(let i=0;i<10;i++)reversed=advanceClassicSkiSpin(reversed,.05,true,true,{spin:-1,flip:-1});
 assert.ok(reversed.spinVelocity<0&&reversed.flipVelocity<0);
 assert.ok(reversed.rotationDegrees<stopped.rotationDegrees);
});
test("flips must finish a full turn and both axes must align",()=>{
 for(const flip of [-1,1]){
  const full=advanceClassicSkiSpin(held(0,flip,1),.01,false);
  assert.equal(full.landing,"clean");
  assert.equal(full.stance,0);
  const half=advanceClassicSkiSpin(held(0,flip,.5),.01,false);
  assert.equal(half.landing,"short");
  assert.equal(half.completed,0);
 }
 const combined=advanceClassicSkiSpin(held(1,1,1),.01,false);
 assert.equal(combined.landing,"clean");
 assert.match(combined.latestName,/360.*Frontflip/);
});
test("ground input never starts a hop or rotation; landing clears flip",()=>{
 const idle=initialClassicSkiSpin();
 assert.equal(advanceClassicSkiSpin(idle,.05,false,true,{spin:1,flip:1}),idle);
 const landed=advanceClassicSkiSpin(held(0,1,.5),.01,false);
 assert.equal(landed.flipDegrees,0);
 assert.equal(beginClassicSkiAir(landed).heldControl,false);
});
test("invalid frame time and nonfinite input cannot corrupt orientation",()=>{
 const s=held(1,0,.25);
 assert.equal(advanceClassicSkiSpin(s,NaN,true),s);
 const next=advanceClassicSkiSpin(s,.05,true,true,{spin:Infinity,flip:NaN});
 assert.ok(Number.isFinite(next.rotationDegrees));
 assert.ok(next.spinVelocity<s.spinVelocity);
 assert.equal(next.flipDegrees,0);
});

test("low hops do not rotate or score, and clearance hysteresis avoids threshold chatter",()=>{
 let s=initialClassicSkiSpin();
 for(let i=0;i<30;i++)s=advanceClassicSkiSpin(s,1/60,true,true,{spin:1,flip:1},.5);
 assert.equal(s.rotationDegrees,0);assert.equal(s.flipDegrees,0);
 assert.equal(s.heldControl,false);
 const landed=advanceClassicSkiSpin(s,.01,false);assert.equal(landed.serial,0);
 s=advanceClassicSkiSpin(s,.05,true,true,{spin:1,flip:0},.9);
 const v=s.spinVelocity;
 s=advanceClassicSkiSpin(s,.05,true,true,{spin:1,flip:0},.7);
 assert.ok(s.spinVelocity>v);
 const before=s.spinVelocity;
 s=advanceClassicSkiSpin(s,.05,true,true,{spin:1,flip:0},.2);
 assert.ok(s.spinVelocity<before);
 s=advanceClassicSkiSpin(s,.01,false);
 assert.equal(s.spinVelocity,0);assert.equal(s.flipVelocity,0);
});

test("ordinary hop stays below clearance; explicit trick hop can complete a queued 360 at supported frame rates",()=>{
 for(const hz of [20,30,60,120]){
  for(const impulse of [SKI_ORDINARY_HOP_SPEED,SKI_TRICK_HOP_SPEED]){
   const dt=1/hz;let y=0,vy=impulse,peak=0;
   let s=impulse===SKI_ORDINARY_HOP_SPEED?initialClassicSkiSpin():queueClassicSkiSpin(beginClassicSkiAir(initialClassicSkiSpin()),360);
   for(let i=0;i<3*hz;i++){
    const flight=stepAirborne(y,vy,0,dt);y=flight.y;vy=flight.verticalSpeed;peak=Math.max(peak,y);
    const input=impulse===SKI_ORDINARY_HOP_SPEED?{spin:1,flip:0}:{spin:0,flip:0};
    s=advanceClassicSkiSpin(s,dt,y>.035||vy>.1,true,input,y);
    if(!y&&vy===0)break;
   }
   if(impulse===SKI_ORDINARY_HOP_SPEED){assert.ok(peak<SKI_ROTATION_CLEARANCE);assert.equal(s.serial,0);assert.equal(s.rotationDegrees,0);}
   else{assert.equal(s.serial,1);assert.equal(s.landing,"clean");assert.equal(s.stance,0);}
  }
 }
});
