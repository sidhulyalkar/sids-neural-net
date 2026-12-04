import test from 'node:test';
import assert from 'node:assert/strict';
import {projectReference,jointFocus,segmentEmphasis} from '../lib/twin/visual';
import {jointNames,referencePose} from '../lib/twin/body';
test('focus includes boundary segments and preserves whole-body visibility',()=>{
 assert.equal(jointFocus('head'),'trunk');assert.equal(jointFocus('leftWrist'),'arms');assert.equal(jointFocus('rightKnee'),'legs');
 assert.equal(segmentEmphasis('pelvis','leftHip','legs'),true);
 assert.equal(segmentEmphasis('leftShoulder','leftElbow','legs'),false);
 assert.equal(segmentEmphasis('leftShoulder','leftElbow','all'),true);
});
test('orthographic rotation exposes depth and preserves vertical scale',()=>{
 const p:[number,number,number]=[1,.5,2];
 assert.deepEqual(projectReference(p,0),[358,266]);
 assert.ok(Math.abs(projectReference(p,90)[0]-516)<1e-10);
 assert.equal(projectReference(p,-90)[1],266);
});
test('reference poses remain within diagram vertical and horizontal bounds',()=>{
 for(let i=0;i<=20;i++)for(const lean of [-1,0,1])for(const azimuth of [-90,-45,0,45,90]){
  const p=referencePose(i/20,lean);
  for(const name of jointNames){
   const [x,y]=projectReference(p[name],azimuth);
   assert.ok(x>=0&&x<=400&&y>=0&&y<=390);
  }
 }
});
