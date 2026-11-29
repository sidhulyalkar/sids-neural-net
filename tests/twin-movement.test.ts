import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceSequence,PoseSequenceSchema} from '../lib/twin/poseReplay';
import {movementWindows,similarWindows} from '../lib/twin/movement';
test('reference windows preserve coverage and angles',()=>{
 const windows=movementWindows(referenceSequence(),'left',1000);
 assert.equal(windows.length,4);assert.ok(windows.every(w=>w.coverage===1&&w.meanAngleDeg!==null&&w.meanAbsSpeedDegS!>=0));
 assert.ok(windows[0].meanAngleDeg!>windows[1].meanAngleDeg!);
 const similar=similarWindows(windows[0],windows);
 assert.equal(similar.length,3);assert.ok(similar.every(x=>x.window.startMs!==0));
});
test('gaps and missing joints cannot create angular changes',()=>{
 const s=referenceSequence(),sequence=PoseSequenceSchema.parse({...s,frames:[s.frames[0],{offsetMs:100,joints:{}},{...s.frames[40],offsetMs:1000}]});
 const [w]=movementWindows(sequence,'left',1000);
 assert.equal(w.coverage,0);assert.equal(w.meanAngleDeg,null);assert.deepEqual(similarWindows(w,[w]),[]);
});
test('short observed interval crosses boundary without double counting',()=>{
 const s=referenceSequence(),sequence=PoseSequenceSchema.parse({...s,frames:[s.frames[0],{...s.frames[0],offsetMs:450},{...s.frames[0],offsetMs:550},{...s.frames[0],offsetMs:1000}]});
 const windows=movementWindows(sequence,'left',500);
 assert.deepEqual(windows.map(w=>w.validMs),[50,50]);assert.ok(windows.every(w=>w.meanAngleDeg===null));
 assert.throws(()=>movementWindows(s,'left',0));
});
