import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameSampler, QualityController, PhaseSampler, FRAME_PHASES, wildlifePoseDue, VisibleAnimationClock } from "../lib/world/performance";

test("active frame samples report actual percentiles and reset after each window", () => {
  const sampler = new FrameSampler();
  for (let i = 0; i < 99; i++) assert.equal(sampler.add(0.02), null);
  const report = sampler.add(1.02)!;
  assert.equal(report.frames, 100);
  assert.ok(Math.abs(report.fps - 100 / 3) < 1e-8);
  assert.equal(report.p50, 20);
  assert.equal(report.p95, 20);
  assert.equal(sampler.add(0.02), null);
});

test("resume discards partial windows and invalid intervals cannot pollute metrics", () => {
  const sampler = new FrameSampler();
  sampler.add(2);
  sampler.reset();
  for (const invalid of [NaN, Infinity, 0, -1]) assert.equal(sampler.add(invalid), null);
  assert.equal(sampler.add(2), null);
  assert.equal(sampler.add(1)!.frames, 2);
});

test("quality reduction requires sustained slowness, resets on recovery, and respects floor", () => {
  const quality = new QualityController();
  assert.equal(quality.update(20, 1.5), 1.5);
  assert.equal(quality.update(60, 1.5), 1.5);
  assert.equal(quality.update(20, 1.5), 1.5);
  assert.equal(quality.update(20, 1.5), 1.25);
  quality.update(20, 1);
  quality.reset();
  assert.equal(quality.update(20, 1), 1);
  assert.equal(quality.update(20, 1), 0.75);
  for (let i = 0; i < 8; i++) assert.equal(quality.update(20, 0.75), 0.75);
});

test("quality recovers slowly after stable headroom and respects original DPR ceiling",()=>{
 const q=new QualityController();
 for(let i=0;i<3;i++)assert.equal(q.update(60,.75,1.1,18),.75);
 assert.equal(q.update(60,.75,1.1,18),1);
 for(let i=0;i<3;i++)assert.equal(q.update(60,1,1.1,18),1);
 assert.equal(q.update(60,1,1.1,18),1.1);
 assert.equal(q.update(60,1.1,1.1,60),1.1);
 assert.equal(q.update(60,1.1,1.1,60),.8500000000000001);
});
test("nearby critters and dog targets keep full pose cadence; distant poses are bounded",()=>{
 assert.equal(wildlifePoseDue(10,100,0),true);
 assert.equal(wildlifePoseDue(35,6,0),true);
 assert.equal(wildlifePoseDue(35,20,.04),false);
 assert.equal(wildlifePoseDue(35,20,.067),true);
 assert.equal(wildlifePoseDue(35,20,Infinity),true);
});
test("phase attribution reports per-phase percentiles, excludes invalid input and clears windows",()=>{
 const s=new PhaseSampler();
 for(const phase of FRAME_PHASES){for(let i=1;i<=100;i++)s.add(phase,i);s.add(phase,NaN);s.add(phase,-1);}
 const report=s.report();
 for(const phase of FRAME_PHASES)assert.deepEqual(report[phase],{count:100,p50:50,p95:95,max:100});
 for(const phase of FRAME_PHASES)assert.deepEqual(s.report()[phase],{count:0,p50:null,p95:null,max:null});
});

test("regional animation clock suspends hidden and reduced motion updates and refreshes on reentry",()=>{
 const clock=new VisibleAnimationClock();
 assert.equal(clock.sample(1,true,30),1);
 assert.equal(clock.sample(1.01,true,30),null);
 assert.equal(clock.sample(1.04,true,30),1.04);
 assert.equal(clock.sample(1.05,false,30),null);
 assert.equal(clock.sample(1.06,true,12),1.06);
 assert.equal(clock.sample(1.07,true,12,true),0);
 assert.equal(clock.sample(10,true,12,true),null);
 assert.equal(clock.sample(10.01,true,12,false),10.01);
 assert.equal(clock.sample(.01,true,12),.01);
 assert.equal(clock.sample(NaN,true,12),null);
 assert.equal(clock.sample(.02,true,0),null);
});
