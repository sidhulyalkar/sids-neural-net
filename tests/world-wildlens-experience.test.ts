import assert from 'node:assert/strict';
import test from 'node:test';
import { deriveExpeditions } from '../lib/world/wildlens/expeditions.mjs';
import { resolveCaptureEvidence } from '../lib/world/wildlens/captureEvidence.mjs';
import { createArchiveIndex } from '../lib/world/wildlens/archive';
import { ALPINE_CAPTURE_CATALOG, ALPINE_CAPTURE_REGIONS } from '../lib/world/wildlens/alpinePilot';
import type { WorldAnimal } from '../lib/world/wildlens/contracts';
import { buildComparisonManifest } from '../lib/world/wildlens/buildComparisonManifest';
import { createComparisonIndex } from '../lib/world/wildlens/comparisonManifest';
const catalog = ALPINE_CAPTURE_CATALOG;
const regions = [...ALPINE_CAPTURE_REGIONS,{id:'lagoon',name:'Reef'}];
const shot = (id:string,animalIds:string[],regionId='mountain') => ({id,animalIds,regionId});
const progress = (rows:ReturnType<typeof deriveExpeditions>,id:string) => rows.find(r=>r.id===id);
test('only capturable catalog contributes expedition targets; empty roster has none',()=>{
  const rows=deriveExpeditions([],catalog,regions);
  assert.equal(rows.length,4);
  assert.ok(rows.every(r=>r.found===0));
  assert.equal(progress(rows,'region:mountain')?.total,2);
  assert.equal(progress(rows,'region:lagoon'),undefined);
  assert.deepEqual(deriveExpeditions([],[],regions),[]);
});
test('duplicate IDs and unknown animals never count as repeat sightings',()=>{
  const rows=deriveExpeditions([shot('1',['american-pika','american-pika','unknown']),shot('1',['american-pika'])],catalog,regions);
  assert.equal(progress(rows,'first-encounter')?.found,1);
  assert.equal(progress(rows,'archive-discovery')?.found,1);
  assert.equal(progress(rows,'repeat-encounter')?.found,0);
  assert.equal(progress(rows,'region:mountain')?.found,1);
});
test('repeat across distinct captures and regional membership; deletion reverses credit',()=>{
  const rows=deriveExpeditions([shot('1',['american-pika']),shot('2',['american-pika','snowshoe-hare'],'lagoon')],catalog,regions);
  assert.equal(progress(rows,'repeat-encounter')?.found,0);
  const valid = deriveExpeditions([shot('1',['american-pika']),shot('2',['american-pika'])],catalog,regions);
  assert.equal(progress(valid,'repeat-encounter')?.found,1);
  assert.equal(progress(rows,'region:mountain')?.found,1);
  assert.ok(deriveExpeditions([],catalog,regions).every(r=>r.found===0));
});
test('actual archive evidence is explicit; virtual hare and unknown IDs never get a fabricated photo',()=>{
  const rows=resolveCaptureEvidence(['american-pika','american-pika','snowshoe-hare','unknown'],catalog,createArchiveIndex());
  assert.equal(rows.length,2);
  assert.equal(rows[0].archive?.id,'american-pika');
  assert.ok(rows[0].archive?.photos.every(p=>p.thumb.startsWith('/wild/')));
  assert.equal(rows[1].archive,null);
  assert.equal(rows[1].marine,null);
});
test('mismatched confidence and missing evidence fail closed',()=>{
  const altered:WorldAnimal={...catalog[0],evidence:{kind:'photo',archiveId:'american-pika',confidence:'likely'}};
  const missing:WorldAnimal={...altered,evidence:{kind:'photo',archiveId:'missing',confidence:'sure'}};
  for(const animal of [altered,missing]) assert.equal(resolveCaptureEvidence([animal.id],[animal],createArchiveIndex())[0].archive,null);
});

test('client manifest contains only registered evidence, public photo fields and ready travel links',()=>{
  const manifest=buildComparisonManifest(catalog);
  assert.deepEqual(manifest.animals.map(a=>a.id),['american-pika']);
  assert.deepEqual(manifest.marine,[]);
  for(const a of manifest.animals){
    assert.ok(a.travel.every(t=>t.status==='ready'));
    assert.equal(a.habitat,null);
    for(const p of a.photos) assert.deepEqual(Object.keys(p).sort(),['height','id','src','thumb','width']);
  }
  const resolved=resolveCaptureEvidence(['american-pika','snowshoe-hare'],catalog,createComparisonIndex(manifest));
  assert.equal(resolved[0].archive?.id,'american-pika');
  assert.equal(resolved[1].archive,null);
  assert.deepEqual(buildComparisonManifest([]),{animals:[],marine:[]});
});
