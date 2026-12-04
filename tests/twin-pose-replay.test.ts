import test from 'node:test';
import assert from 'node:assert/strict';
import {PoseSequenceSchema,referenceSequence,frameAt,displayBounds,displayPose,kneeAngle,videoSeekSeconds,poseCoverage} from '../lib/twin/poseReplay';
test('reference frames and fixed bounds',()=>{
 const s=referenceSequence(),b=displayBounds(s);assert.equal(s.frames.length,81);
 assert.equal(frameAt(s,75)?.offsetMs,50);
 assert.ok(kneeAngle(s.frames[0].joints,'left')!>179);
 assert.ok(kneeAngle(s.frames[40].joints,'left')!<120);
 assert.ok(Object.values(displayPose(s.frames[0].joints,b)).flat().every(Number.isFinite));
});
test('reject invalid timebase and private extras; abstain on gaps and missing joints',()=>{
 const s=referenceSequence(),f=s.frames[0];
 const sparse=PoseSequenceSchema.parse({...s,frames:[f,{offsetMs:1000,joints:{leftHip:null}}]});
 assert.equal(frameAt(sparse,500),null);assert.equal(kneeAngle(sparse.frames[1].joints,'left'),null);
 assert.equal(frameAt(sparse,-1),null);assert.equal(frameAt(sparse,1001),null);
 assert.equal(PoseSequenceSchema.safeParse({...s,frames:[f,f]}).success,false);
 assert.equal(PoseSequenceSchema.safeParse({...s,latitude:12}).success,false);
 assert.equal(PoseSequenceSchema.safeParse({...s,evidence:'model-estimate'}).success,false);
 assert.equal(PoseSequenceSchema.safeParse({...s,frames:[{offsetMs:0,joints:{}}]}).success,false);
});
test('manual video mapping bounds',()=>{
 assert.equal(videoSeekSeconds(500,200,10),.7);
 assert.equal(videoSeekSeconds(500,-600,10),null);
 assert.equal(videoSeekSeconds(500,200,.1),null);
 assert.equal(videoSeekSeconds(500,0,NaN),null);
});

test('coverage does not fabricate missing observations',()=>{
 const ref=referenceSequence(),sequence=PoseSequenceSchema.parse({...ref,frames:[ref.frames[0],{offsetMs:1000,joints:{}}]});
 const qc=poseCoverage(sequence);assert.equal(qc.usable,1);assert.equal(qc.count,2);assert.equal(qc.left,1);assert.equal(qc.right,1);assert.equal(qc.largestGapMs,1000);assert.ok(qc.joints.every(j=>j.available===1));
});
