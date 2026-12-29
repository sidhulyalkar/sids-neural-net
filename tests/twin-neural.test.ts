import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPolicy, defaultProtocol, initialState, simulate, step, probabilityA, score } from '../lib/twin/neural';
import { PublicTwinSchema, publicTwin } from '../lib/twin/public';
test('reproducible trials, bounded values and correct reversal',()=>{
  const a=simulate(defaultProtocol,defaultPolicy);
  assert.deepEqual(a,simulate(defaultProtocol,defaultPolicy));
  assert.equal(a.length,60);
  assert.equal(a[29].rewardA,.8);
  assert.ok(Math.abs(a[30].rewardA-.2)<1e-9);
  for(const t of a) for(const v of [t.qa,t.qb,t.probabilityA]) assert.ok(v>=0&&v<=1);
  assert.ok(score(a)>=0&&score(a)<=60);
});
test('choice update only changes selected action',()=>{
  const r=step(initialState,0,defaultProtocol,defaultPolicy,0);
  assert.equal(r.state.qb,.5);
  assert.equal(r.state.qa,.5+defaultPolicy.learningRate*(r.trial.reward-.5));
  assert.equal(probabilityA(initialState,defaultPolicy),.5);
});
test('invalid protocols are rejected',()=>{
  assert.throws(()=>simulate({...defaultProtocol,trials:Infinity},defaultPolicy),RangeError);
  assert.throws(()=>simulate(defaultProtocol,{...defaultPolicy,learningRate:NaN}),RangeError);
  assert.throws(()=>step(initialState,-1,defaultProtocol,defaultPolicy),RangeError);
});
test('public schema rejects private keys and unsupported fitting claims',()=>{
  assert.equal(PublicTwinSchema.safeParse(publicTwin).success,true);
  assert.equal(PublicTwinSchema.safeParse({...publicTwin,rawEEG:[1]}).success,false);
  assert.equal(PublicTwinSchema.safeParse({...publicTwin,model:'multimodal'}).success,false);
  assert.equal(PublicTwinSchema.safeParse({...publicTwin,state:'reviewed-summary',model:'multimodal'}).success,false);
  assert.equal(PublicTwinSchema.safeParse({...publicTwin,evidence:[{...publicTwin.evidence[0],location:'private'}]}).success,false);
});
