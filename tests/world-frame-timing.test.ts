import assert from "node:assert/strict";
import test from "node:test";
import {worldFrameDelta,advanceApproach} from "../lib/world/frameTiming";

test("startup, resume, and stalled frames cannot extrapolate camera or reverse physics",()=>{
 for(const raw of [-12,-.016,0,.008,.016,.05,3,NaN,Infinity]){
  const dt=worldFrameDelta(raw),alpha=1-Math.exp(-dt*3.6);
  assert.ok(dt>=0&&dt<=.05);
  assert.ok(alpha>=0&&alpha<1);
  const position=42+(7-42)*alpha;
  assert.ok(position>=7&&position<=42);
 }
 assert.equal(worldFrameDelta(1/60),1/60);
});

test("armed approach catch-up is finite and uses collision-sized steps",()=>{
 const result=advanceApproach(0,.8,(state,dt)=>{assert.ok(dt<=.025);return state+dt;},()=>false);
 assert.ok(Math.abs(result.state-.3)<1e-9);assert.equal(result.steps,12);
 for(const bad of [NaN,Infinity,-1,0])assert.equal(advanceApproach(7,bad,()=>{throw Error("unexpected step");},()=>false).state,7);
});
test("catch-up stops at the first boundary instead of skipping the next phase",()=>{
 const r=advanceApproach(0,.3,(x,dt)=>x+dt*10,(a,b)=>a<.5&&b>=.5);
 assert.equal(r.state,.5);assert.equal(r.steps,2);assert.equal(r.consumed,.05);
});
test("equivalent approach steps produce equivalent progress across render cadences",()=>{
 const move=(s:number,dt:number)=>s+dt*13;
 const never=()=>false;
 const slow=advanceApproach(0,.3,move,never).state;
 let fast=0;for(let i=0;i<12;i++)fast=advanceApproach(fast,.025,move,never).state;
 assert.ok(Math.abs(slow-fast)<1e-10);
});
