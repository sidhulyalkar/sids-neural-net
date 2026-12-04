import test from 'node:test';
import assert from 'node:assert/strict';
import {bodyEnvelope,segmentGeometry} from '../lib/twin/envelope';
import {referencePose} from '../lib/twin/body';
test('segment geometry preserves endpoints and unit direction',()=>{
 const a:[number,number,number]=[1,2,3],b:[number,number,number]=[4,6,3];
 const g=segmentGeometry(a,b)!;assert.equal(g.length,5);assert.deepEqual(g.center,[2.5,4,3]);
 assert.ok(Math.abs(Math.hypot(...g.direction)-1)<1e-12);
 assert.equal(segmentGeometry(a,a),null);
});
test('envelope follows pose and omits unavailable or degenerate segments',()=>{
 const p=referencePose(0,0),q=referencePose(1,0);
 assert.equal(bodyEnvelope(p).length,10);
 assert.equal(bodyEnvelope(q).length,10);
 assert.notDeepEqual(bodyEnvelope(p),bodyEnvelope(q));
 assert.deepEqual(bodyEnvelope({}),[]);
 assert.equal(bodyEnvelope({leftHip:p.leftHip,leftKnee:p.leftKnee}).length,1);
 assert.deepEqual(bodyEnvelope({leftHip:p.leftHip,leftKnee:p.leftHip}),[]);
});
