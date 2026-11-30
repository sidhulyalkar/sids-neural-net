import test from 'node:test';
import assert from 'node:assert/strict';
import {referencePose} from '../lib/twin/body';
import {readAngle,trunkInclination,angleTimeline,angleRuns,angleSummary} from '../lib/twin/kinematics';
test('reference angles, missing and degenerate joints',()=>{
 const p=referencePose(0,0);
 assert.equal(readAngle(p,'left-knee'),180);
 assert.equal(readAngle(p,'right-knee'),180);
 assert.equal(trunkInclination(p),0);
 assert.ok(Math.abs(trunkInclination(referencePose(0,1))!-.32*180/Math.PI)<1e-10);
 assert.equal(readAngle({...p,leftKnee:null},'left-knee'),null);
 assert.equal(readAngle({...p,leftKnee:p.leftHip},'left-knee'),null);
 assert.equal(trunkInclination({...p,chest:p.pelvis}),null);
});
test('timeline preserves missing samples and splits at large gaps',()=>{
 const p=referencePose(0,0),points=angleTimeline([{offsetMs:0,joints:p},{offsetMs:50,joints:p},{offsetMs:100,joints:{}},{offsetMs:150,joints:p},{offsetMs:450,joints:p}],'left-knee');
 assert.deepEqual(angleRuns(points).map(r=>r.map(p=>p.offsetMs)),[[0,50],[150],[450]]);
 assert.deepEqual(angleSummary(points),{available:4,total:5,median:180,min:180,max:180});
 assert.deepEqual(angleSummary([{offsetMs:0,value:null}]),{available:0,total:1,median:null,min:null,max:null});
 assert.throws(()=>angleRuns(points,251));
});
test('sample summary is not time weighted',()=>{
 assert.deepEqual(angleSummary([{offsetMs:0,value:30},{offsetMs:100,value:90},{offsetMs:200,value:60},{offsetMs:10000,value:120}]),{available:4,total:4,median:75,min:30,max:120});
});
