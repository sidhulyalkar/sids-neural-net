import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CORAL_CAIRNS,coralCairnY,nearbyCoralCairn,SPORT_HIGHLIGHTS} from '../lib/world/highlightCairns';
import {SEA_SURFACE,maxDiveDepth,waterZone} from '../lib/world/model';
test('coral cairns are submerged, reachable and strictly dive gated',()=>{
 for(const c of CORAL_CAIRNS){
  const y=coralCairnY(c.point)+1;
  assert.equal(waterZone(c.point),c.zone);
  assert.ok(y<SEA_SURFACE-.8);
  assert.ok(SEA_SURFACE-maxDiveDepth(c.point)<y+1.7,'reachable above floor');
  assert.equal(nearbyCoralCairn(c.point,y,'dive')?.id,c.id);
  assert.equal(nearbyCoralCairn(c.point,y,'land'),null);
  assert.equal(nearbyCoralCairn(c.point,y,'surface'),null);
  assert.equal(nearbyCoralCairn(c.point,SEA_SURFACE,'dive'),null);
  assert.equal(nearbyCoralCairn({x:c.point.x+4,z:c.point.z},y,'dive'),null);
  assert.equal(nearbyCoralCairn(c.point,y+4,'dive'),null);
 }
});
test('curated highlights have unique IDs and real local media assets',()=>{
 const ids=new Set<string>();
 for(const clips of Object.values(SPORT_HIGHLIGHTS))for(const clip of clips){
  assert.ok(!ids.has(clip.id));ids.add(clip.id);
  for(const path of [clip.src,clip.poster]){
   assert.ok(path.startsWith('/')&&!path.includes('..'));
   assert.ok(fs.existsSync('public'+path),path);
  }
  assert.ok(clip.title&&clip.description);
 }
});
