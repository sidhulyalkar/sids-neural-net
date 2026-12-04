import test from 'node:test';
import assert from 'node:assert/strict';
import {spatialProtocol,spatialScore} from '../lib/twin/spatial';
test('balanced reproducible protocol and exact scoring',()=>{
 const p=spatialProtocol(71);assert.equal(p.length,12);assert.deepEqual(p,spatialProtocol(71));
 assert.ok(p.every(t=>new Set(t.targets).size===t.load));
 const score=spatialScore(71,p.map(t=>({index:t.index,selected:t.targets})));
 assert.equal(score.completed,true);assert.ok(score.byLoad.every(r=>r.count===3&&r.exact===3&&r.meanHits===r.load));
 assert.equal(score.byLoad[0].chanceHits,.25);
});
test('invalid responses and incomplete sessions',()=>{
 assert.equal(spatialScore(71,[]).completed,false);
 assert.throws(()=>spatialScore(71,[{index:0,selected:[0,0]}]));
 assert.throws(()=>spatialScore(71,[{index:1,selected:[0,1]}]));
 assert.throws(()=>spatialScore(71,[{index:0,selected:[0,16]}]));
 assert.throws(()=>spatialProtocol(-1));
});
