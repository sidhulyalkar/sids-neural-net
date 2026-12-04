import test from 'node:test';
import assert from 'node:assert/strict';
import {taperedOutline,viewDepth} from '../lib/twin/plateGeometry';
import {referencePose} from '../lib/twin/body';
import {bodyEnvelope} from '../lib/twin/envelope';
import {projectReference} from '../lib/twin/visual';
test('tapered shape rejects invalid or coincident points',()=>{
 assert.equal(taperedOutline([0,0],[0,0],2,1),null);
 assert.equal(taperedOutline([0,0],[4,0],-1,1),null);
 assert.equal(taperedOutline([NaN,0],[4,0],2,1),null);
 assert.match(taperedOutline([0,0],[4,0],2,1)!,/^M.* Z$/);
});
test('reference volume projection remains finite at all supported angles',()=>{
 for(const a of [-90,-45,0,24,45,90])for(const c of [0,.5,1])for(const lean of [-1,0,1]){
  const pose=referencePose(c,lean);
  for(const s of bodyEnvelope(pose)){
   assert.ok(Number.isFinite(viewDepth(s.center,a)));
   const shape=taperedOutline(projectReference(pose[s.from],a),projectReference(pose[s.to],a),s.radius*158,s.radius*110);
   assert.ok(shape===null||!/(NaN|Infinity)/.test(shape));
  }
 }
});
