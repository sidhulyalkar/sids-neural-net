import test from 'node:test';
import assert from 'node:assert/strict';
import {collectionProtocol,matchesCollectionProtocol,expectedReward,sameCondition} from '../lib/twin/collectionProtocol';
import {defaultPolicy,simulate} from '../lib/twin/neural';
import {SessionSchema,fitSessions,syntheticSessions} from '../lib/twin/calibration';
test('collection protocol fixes trial count and varies reversal deterministically',()=>{
 const reversals=new Set(Array.from({length:100},(_,seed)=>collectionProtocol(seed).reversal));
 assert.ok(reversals.size>5);assert.ok([...reversals].every(n=>n>=20&&n<=40));
 assert.throws(()=>collectionProtocol(-1));
 assert.equal(matchesCollectionProtocol({...collectionProtocol(42),seed:-1}),false);
 const p=collectionProtocol(42);assert.ok(matchesCollectionProtocol(p));assert.equal(matchesCollectionProtocol({...p,reversal:10}),false);
 assert.ok(simulate(p,defaultPolicy).every(t=>t.reward===expectedReward(p,t.index,t.choice)));
});
test('concealed task exports validate rewards; condition mixtures rejected',()=>{
 const protocol=collectionProtocol(42),session={schemaVersion:1,task:'probabilistic-reversal-demo',timing:'uncalibrated',condition:'concealed-v1',protocol,referencePolicy:defaultPolicy,completed:true,trials:simulate(protocol,defaultPolicy).map(t=>({index:t.index,choice:t.choice,reward:t.reward,elapsedMs:0}))};
 assert.ok(SessionSchema.safeParse(session).success);
 const corrupt={...session,trials:session.trials.map((t,i)=>i===0?{...t,reward:1-t.reward}:t)};
 assert.equal(SessionSchema.safeParse(corrupt).success,false);
 assert.equal(SessionSchema.safeParse({...session,protocol:{...protocol,seed:-1}}).success,false);
 assert.throws(()=>fitSessions([session,...syntheticSessions().slice(0,2)]),/Do not combine/);
 assert.equal(sameCondition([{}, {condition:'open-v1'}]),'open-v1');
});
