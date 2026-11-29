import test from 'node:test';
import assert from 'node:assert/strict';
import {discCommand,mergeObservations,ObservationSchema,recallSummary} from '../lib/twin/observations';
import {discountProtocol,fitDiscount,discountProbability} from '../lib/twin/experiments';
import {referencePose,jointAngle} from '../lib/twin/body';
const command=discCommand({power:60,aimOffset:2,loft:24},0,'shot-1','session-1');
const bundle=(observations:unknown[])=>({schemaVersion:1,observations});
test('registry is idempotent, rejects conflicting revisions, and preserves new revisions',()=>{
 const old=mergeObservations([],bundle([command]));
 assert.deepEqual(mergeObservations(old,bundle([command])),old);
 assert.throws(()=>mergeObservations(old,bundle([{...command,loft:30}])));
 const next=mergeObservations(old,bundle([{...command,revision:2,loft:30}]));
 assert.equal(next[0].revision,2);
 assert.deepEqual(mergeObservations(next,bundle([command])),next);
 assert.throws(()=>mergeObservations(old,bundle([{...command,revision:2,sessionId:'other'}])));
 assert.equal(ObservationSchema.safeParse({...command,latitude:1}).success,false);
});
test('unknown recall is excluded from observed denominator',()=>{
 const common={schemaVersion:1,source:'woof',kind:'recall-opportunity',sessionId:'s',artifactId:'a',revision:1,visibility:'private-local',evidence:'reviewed-observation',initialDistanceM:null,latencyMs:null};
 const rows=mergeObservations([],bundle([{...common,id:'a',outcome:'unknown'},{...common,id:'b',outcome:'returned'},{...common,id:'c',outcome:'not-returned'}]));
 assert.deepEqual(recallSummary(rows),{returned:1,known:2,unknown:1,rate:.5});
 assert.equal(recallSummary([]).rate,null);
 assert.equal(ObservationSchema.safeParse({...common,id:'d',outcome:'unknown',latencyMs:1}).success,false);
});
test('discount task reproducible, bounded, and rejects incomplete trials',()=>{
 const p=discountProtocol(42);assert.equal(p.length,24);assert.deepEqual(p,discountProtocol(42));
 assert.ok(discountProbability(p[0],0,8)>discountProbability(p[0],1,8));
 assert.throws(()=>fitDiscount([],42));
 const result=fitDiscount(p.map(t=>({...t,choice:'later'})),42);
 assert.equal(result.validated,false);assert.ok(Number.isFinite(result.trainingLoss));
});
test('reference knee flexion and approximate rigid lower-limb lengths',()=>{
 const a=referencePose(0,0),b=referencePose(1,0);
 assert.ok(jointAngle(a.leftHip,a.leftKnee,a.leftAnkle)>179);
 assert.ok(jointAngle(b.leftHip,b.leftKnee,b.leftAnkle)<120);
 const length=(u:number[],v:number[])=>Math.hypot(...u.map((x,i)=>x-v[i]));
 assert.ok(Math.abs(length(a.leftKnee,a.leftAnkle)-length(b.leftKnee,b.leftAnkle))<1e-9);
 assert.ok(Math.abs(length(b.leftHip,b.leftKnee)-.55)<.001);
});
