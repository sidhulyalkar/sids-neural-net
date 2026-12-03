import test from 'node:test';
import assert from 'node:assert/strict';
import {beginOceanBalance,oceanBalanceKey,stepOceanBalance,oceanBalancePose,oceanRailPoint,OCEAN_RAIL_LENGTH} from '../lib/world/oceanBalanceRail';
import {isWater,SEA_SURFACE} from '../lib/world/model';
import {joshuaHabitat,joshuaTreeSites} from '../lib/world/joshuaTrees';
test('only fresh alternating presses balance; OS repeats cannot cause or prevent a fall',()=>{
 let s=oceanBalanceKey(beginOceanBalance(1),'a');
 assert.equal(oceanBalanceKey(s,'a',true),s);
 assert.equal(oceanBalanceKey(s,'d').phase,'riding');
 assert.equal(oceanBalanceKey(s,'a').phase,'falling');
 s=oceanBalanceKey(oceanBalanceKey(s,'d'),'d');assert.equal(s.phase,'falling');
});
test('clean cadence completes real rail distance at multiple frame rates',()=>{
 for(const hz of [20,60,120]){
  let s=beginOceanBalance(1),key:'a'|'d'='a';
  for(let i=0;i<hz*8&&s.phase==='riding';i++){
   if(i%Math.round(hz/5)===0){s=oceanBalanceKey(s,key);key=key==='a'?'d':'a';}
   s=stepOceanBalance(s,1/hz);
  }
  assert.equal(s.distance,OCEAN_RAIL_LENGTH);assert.equal(s.reason,'Rail completed');
 }
 for(const side of [-1,1] as const){const a=oceanRailPoint(side,0),b=oceanRailPoint(side,24);assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-24)<1e-8);}
});
test('idle rider loses balance and every fall lands in water',()=>{
 let idle=beginOceanBalance(1);for(let i=0;i<180;i++)idle=stepOceanBalance(idle,1/60);
 assert.equal(idle.reason,'Lost balance');
 for(const side of [-1,1] as const)for(const distance of [0,1,8,24]){
  let s={...beginOceanBalance(side),distance,phase:'falling' as const} as ReturnType<typeof beginOceanBalance>;
  for(let i=0;i<180&&s.phase!=='done';i++)s=stepOceanBalance(s,1/60);
  assert.equal(s.phase,'done');const p=oceanBalancePose(s);assert.ok(isWater(p));assert.ok(p.y<=SEA_SURFACE-.42);
 }
});
test('Joshua forest stays within low dry bike-track habitat',()=>{
 for(const p of joshuaTreeSites())assert.ok(joshuaHabitat(p));
 assert.equal(joshuaHabitat({x:0,z:0}),false);
});
