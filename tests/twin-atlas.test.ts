import test from 'node:test';
import assert from 'node:assert/strict';
import { DemoBundleSchema,EventSchema,demoEvents,eventKey,neighbors,sessionTrajectory,normalizeDemoEvent,sources } from '../lib/twin/events';
import { fitSessions,syntheticSessions,SessionSchema,evaluate,publicSimulation } from '../lib/twin/calibration';
import { defaultPolicy,defaultProtocol } from '../lib/twin/neural';
test('every producer has valid examples with independent features and ordered replay',()=>{
 assert.equal(demoEvents.length,24);
 for(const source of sources){
  const e=demoEvents.find(e=>e.source===source)!;
  assert.deepEqual(normalizeDemoEvent(source,e),e);
  assert.equal(sessionTrajectory(e,demoEvents).length,6);
  assert.ok(neighbors(e,demoEvents).every(n=>n.event.source===source&&eventKey(n.event)!==eventKey(e)));
 }
});
test('contracts reject private payloads, mismatched source, malformed intervals and duplicate events',()=>{
 const e=demoEvents[0];
 assert.equal(EventSchema.safeParse({...e,latitude:1}).success,false);
 assert.equal(EventSchema.safeParse({...e,endMs:e.startMs}).success,false);
 assert.equal(EventSchema.safeParse({...e,samples:[...e.samples].reverse()}).success,false);
 assert.throws(()=>normalizeDemoEvent('woof',e));
 assert.equal(DemoBundleSchema.safeParse({schemaVersion:1,events:[e,e]}).success,false);
 assert.equal(DemoBundleSchema.safeParse({schemaVersion:1,events:[{...e,evidence:{...e.evidence,kind:'reviewed-observation'}}]}).success,false);
});
test('fitting is deterministic and held-out outcomes do not affect chosen parameters',()=>{
 const data=syntheticSessions(), first=fitSessions(data);
 assert.deepEqual(first,fitSessions(data));
 const last=data.at(-1)!;
 const changed={...last,trials:last.trials.map(t=>({...t,choice:t.choice===0?1:0}))};
 const second=fitSessions([...data.slice(0,-1),changed]);
 assert.deepEqual(first.policy,second.policy);
 assert.equal(first.testSessions,1);assert.equal(first.trainSessions,3);
 assert.equal(first.test.trials,100);
 assert.equal(first.publication,'not-qualified');
 assert.ok(Number.isFinite(first.test.logLoss));
 assert.ok(first.test.brier>=0&&first.test.brier<=1);
});
test('chance loss and Brier score have known values',()=>{
 const m=evaluate(syntheticSessions(),{learningRate:0,sensitivity:0,perseveration:0});
 assert.ok(Math.abs(m.logLoss-Math.log(2))<1e-10);assert.equal(m.brier,.25);
});
test('reject incomplete sessions and duplicate seeds',()=>{
 const data=syntheticSessions();
 assert.throws(()=>fitSessions(data.slice(0,2)));
 assert.throws(()=>fitSessions([data[0],data[0],data[1]]));
 assert.equal(SessionSchema.safeParse({...data[0],trials:data[0].trials.slice(1)}).success,false);
});
test('public simulator is bounded and explicitly synthetic',()=>{
 const r=publicSimulation(defaultProtocol,defaultPolicy);
 assert.equal(r.personalized,false);assert.equal(r.trials.length,60);
 assert.throws(()=>publicSimulation({...defaultProtocol,trials:201}));
 assert.throws(()=>publicSimulation({...defaultProtocol,high:.99}));
});
