import test from 'node:test';
import assert from 'node:assert/strict';
import {ActivityHistorySchema,demoHistory,predictActivity,evaluateActivity} from '../lib/twin/activity';
const context={dayType:'weekday',period:'midday',previous:'dog-walk'} as const;
test('context estimates sum to one and abstain on insufficient evidence',()=>{
 assert.equal(predictActivity([],context).abstain,true);
 const result=predictActivity(demoHistory().days,context);
 assert.equal(result.abstain,false);assert.equal(result.distribution[0].activity,'work');
 assert.ok(Math.abs(result.distribution.reduce((s,p)=>s+p.probability,0)-1)<1e-12);
 assert.equal(result.method,'context-and-previous');
});
test('unknown periods do not contribute, backoff is explicit',()=>{
 const days=demoHistory().days;
 const result=predictActivity(days,{...context,previous:'rest'});
 assert.equal(result.method,'context-only');assert.equal(result.support,10);
 const blank=days.map(d=>({...d,slots:{...d.slots,midday:null}}));
 assert.equal(predictActivity(blank,context).abstain,true);
});
test('historical holdout and privacy schema',()=>{
 const h=demoHistory(),result=evaluateActivity(h.days);
 assert.ok(result&&result.eligible>0&&result.scored<=result.eligible);
 assert.equal(evaluateActivity(h.days.slice(0,4)),null);
 assert.equal(ActivityHistorySchema.safeParse({...h,location:'private'}).success,false);
 assert.equal(ActivityHistorySchema.safeParse({...h,days:[h.days[0],h.days[0]]}).success,false);
});
