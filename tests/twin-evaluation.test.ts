import test from 'node:test';
import assert from 'node:assert/strict';
import {syntheticSessions,type Session} from '../lib/twin/calibration';
import {evaluateRepeat,repeatProbability,rollingEvaluation} from '../lib/twin/evaluation';
import {simulate} from '../lib/twin/neural';
function sessions():Session[]{
 const first=syntheticSessions();
 const template=first[0],protocol={...template.protocol,seed:105};
 return [...first,{...template,protocol,trials:simulate(protocol,template.referencePolicy).map(t=>({index:t.index,choice:t.choice,reward:t.reward,elapsedMs:0}))}];
}
test('three chronological folds and weighted scores',()=>{
 const result=rollingEvaluation(sessions());
 assert.deepEqual(result.folds.map(f=>f.trainSessions),[2,3,4]);
 assert.equal(result.heldOutTrials,300);assert.equal(result.publication,'not-qualified');
 assert.ok(result.pooled.every(x=>Number.isFinite(x.logLoss)&&x.brier>=0&&x.brier<=1));
 assert.ok(Math.abs(result.pooled.find(x=>x.model==='chance')!.logLoss-Math.log(2))<1e-10);
});
test('future choices cannot change earlier fit or repetition parameters',()=>{
 const data=sessions(),a=rollingEvaluation(data);
 const last=data.at(-1)!;
 const b=rollingEvaluation([...data.slice(0,-1),{...last,trials:last.trials.map(t=>({...t,choice:t.choice===0?1:0}))}]);
 assert.deepEqual(a.folds.slice(0,2),b.folds.slice(0,2));
 assert.deepEqual(a.folds[2].policy,b.folds[2].policy);
 assert.equal(a.folds[2].repeatProbability,b.folds[2].repeatProbability);
});
test('repetition is smoothed, chance score exact, insufficient sessions rejected',()=>{
 const data=sessions();assert.equal(repeatProbability([]),.5);
 assert.ok(Math.abs(evaluateRepeat(data[0],.5).logLoss-Math.log(2))<1e-10);
 assert.throws(()=>rollingEvaluation(data.slice(0,4)));assert.throws(()=>rollingEvaluation([...data.slice(0,4),data[0]]));
});
