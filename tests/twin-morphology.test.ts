import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceSequence,PoseSequenceSchema} from '../lib/twin/poseReplay';
import {segmentConsistency} from '../lib/twin/morphology';
test('reference thigh length is stable across articulation',()=>{
 const result=segmentConsistency(referenceSequence()),thigh=result.find(x=>x.id==='left-thigh')!;
 assert.ok(Math.abs(thigh.medianLength!-.55)<1e-10);
 assert.ok(thigh.relativeMad!<1e-10);assert.equal(thigh.coverage,1);
});
test('missing samples abstain and outlier does not dominate median',()=>{
 const s=referenceSequence();
 const sparse=PoseSequenceSchema.parse({...s,frames:s.frames.map((f,i)=>i===0?f:{offsetMs:f.offsetMs,joints:{}})});
 assert.ok(segmentConsistency(sparse).every(x=>x.medianLength===null));
 const changed=PoseSequenceSchema.parse({...s,frames:s.frames.map((f,i)=>i===10?{...f,joints:{...f.joints,leftKnee:[5,5,5]}}:f)});
 const thigh=segmentConsistency(changed).find(x=>x.id==='left-thigh')!;
 assert.ok(Math.abs(thigh.medianLength!-.55)<1e-10);
});
