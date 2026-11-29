import test from 'node:test';
import assert from 'node:assert/strict';
import {discCommand} from '../lib/twin/observations';
import {emptyRegistry,mergeRegistry,withdrawObservation} from '../lib/twin/registry';
const shot=discCommand({power:60,aimOffset:2,loft:24},0,'shot-1','session-1');
const bundle=(observations:unknown[])=>({schemaVersion:1,observations});
test('local withdrawal removes payload and prevents reimport across revisions',()=>{
 const old=mergeRegistry(emptyRegistry,bundle([shot]));
 const next=withdrawObservation(old,shot);
 assert.deepEqual(next.observations,[]);
 assert.deepEqual(next.withdrawn,[{source:'iland',id:'shot-1'}]);
 assert.deepEqual(mergeRegistry(next,bundle([{...shot,revision:2}])),next);
 assert.deepEqual(mergeRegistry(old,next),next);
 assert.deepEqual(mergeRegistry(emptyRegistry,next),next);
 assert.equal(old.observations.length,1);
});
test('conflicting revisions remain atomic and withdrawals scoped to source',()=>{
 const old=mergeRegistry(emptyRegistry,bundle([shot]));
 assert.throws(()=>mergeRegistry(old,bundle([{...shot,loft:30}])));
 assert.equal(old.observations[0],old.observations[0]);
 const next=mergeRegistry(old,{schemaVersion:2,visibility:'private-local',observations:[],withdrawn:[{source:'woof',id:shot.id}]});
 assert.equal(next.observations.length,1);
 assert.throws(()=>mergeRegistry(old,{...next,withdrawn:[{source:'iland',id:shot.id,location:'private'}]}));
});
