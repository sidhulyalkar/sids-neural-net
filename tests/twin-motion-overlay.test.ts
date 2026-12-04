import test from 'node:test';
import assert from 'node:assert/strict';
import {referencePose} from '../lib/twin/body';
import {observedMotion,speedColor,type MotionFrame} from '../lib/twin/motionOverlay';
const frames:MotionFrame[]=Array.from({length:11},(_,i)=>({offsetMs:i*50,joints:referencePose(i/10,0)}));
test('ghosts are actual earlier frames and speed uses adjacent observed samples',()=>{
 const result=observedMotion(frames,500,150);
 assert.deepEqual(result.ghostFrames.map(f=>f.offsetMs),[350,200,50]);
 assert.equal(result.sourceMs,500);
 assert.ok(Math.abs(result.speeds.leftKnee!-1.55*.1*180/Math.PI/.05)<1e-9);
 assert.ok(Math.abs(result.speeds.leftElbow!)<1e-9);
 assert.deepEqual(observedMotion(frames,0).speeds,{});
});
test('missing frames and long gaps stop historical overlays',()=>{
 const data=[frames[0],frames[1],{offsetMs:100,joints:{}},frames[3],frames[4],{...frames[5],offsetMs:600}];
 assert.equal(observedMotion(data,100).sourceMs,null);
 assert.deepEqual(observedMotion(data,150).ghostFrames,[]);
 assert.deepEqual(observedMotion(data,150).speeds,{});
 assert.equal(observedMotion(data,500).sourceMs,null);
 assert.deepEqual(observedMotion(data,600).speeds,{});
 assert.deepEqual(observedMotion(data,600).ghostFrames,[]);
});
test('partial joints abstain independently and color bands are deterministic',()=>{
 const p=frames[1],q={...frames[2],joints:{...frames[2].joints,leftKnee:null}};
 const result=observedMotion([p,q],100);
 assert.equal(result.speeds.leftKnee,undefined);
 assert.ok(result.speeds.rightKnee!==undefined);
 assert.equal(speedColor(undefined),'#82949e');assert.equal(speedColor(0),'#8ac5b5');
 assert.equal(speedColor(30),'#d9cb89');assert.equal(speedColor(90),'#e7a46e');assert.equal(speedColor(180),'#ef817a');
 assert.throws(()=>observedMotion(frames,500,501));
});
