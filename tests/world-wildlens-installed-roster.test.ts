import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three/src/Three.Core.js';
import { createAlpineWildlife } from '../components/world/worldAlpineWildlife';
import { createSouthCoastalEcology } from '../components/world/worldSouthCoastalEcology';
import { SOUTH_HABITATS } from '../lib/world/southCoastHabitats';
import { WILDLENS_CAPTURE_CATALOG, WILDLENS_CAPTURE_REGIONS } from '../lib/world/wildlens/captureRoster';
import { WILDLENS_INSTALLED_IDS } from '../src/data/wildlensInstalled';
import { ilandAnimals, wildlensEvidence } from '../src/data/ilandAnimals';
import { buildComparisonManifest } from '../lib/world/wildlens/buildComparisonManifest';
import { createArchiveIndex } from '../lib/world/wildlens/archive';
import { resolveCaptureEvidence } from '../lib/world/wildlens/captureEvidence.mjs';
import type { WorldAnimal } from '../lib/world/wildlens/contracts';

test('installed roster is unique, matches actual owner targets and excludes proposals',()=>{
  const scene=new THREE.Scene(), parent=new THREE.Group();scene.add(parent);
  const alpine=createAlpineWildlife(scene), south=createSouthCoastalEcology(parent);
  try{
    const targets=[...alpine.captureTargets,...south.captureTargets];
    assert.deepEqual(WILDLENS_CAPTURE_CATALOG.map(a=>a.id),[...WILDLENS_INSTALLED_IDS]);
    assert.deepEqual([...new Set(targets.map(t=>t.animalId))].sort(),[...WILDLENS_INSTALLED_IDS].sort());
    assert.equal(new Set(targets.map(t=>t.instanceId)).size,targets.length);
    assert.equal(WILDLENS_CAPTURE_REGIONS.length,2);
    assert.ok(!ilandAnimals.find(a=>a.iland==='eagle-ray')?.wildlens);
    assert.ok(!ilandAnimals.find(a=>a.iland==='sloth')?.wildlens);
    const expected=SOUTH_HABITATS.flatMap(p=>Array.from({length:p.population['sea-lion']??0},(_,i)=>p.id+':sea-lion:'+i));
    assert.deepEqual(south.captureTargets.map(t=>t.instanceId).sort(),expected.sort());
    assert.equal(south.captureTargets.length,3);
    const before=south.captureTargets.map(t=>({id:t.instanceId,mesh:t.mesh,index:t.index}));
    south.update(1,undefined,false);
    assert.deepEqual(south.captureTargets.map(t=>({id:t.instanceId,mesh:t.mesh,index:t.index})),before);
    for(const t of south.captureTargets){
      assert.ok(t.mesh instanceof THREE.InstancedMesh);
      assert.ok(t.mesh.name.endsWith('-sea-lion'));
      assert.ok(t.index!==undefined&&t.index>=0&&t.index<t.mesh.count);
    }
  }finally{south.dispose();alpine.dispose();}
  assert.equal(parent.children.length,0);
});
test('shared manifest contains registered archive photos and preserves sloth confidence before installation',()=>{
  const manifest=buildComparisonManifest(WILDLENS_CAPTURE_CATALOG);
  assert.deepEqual(manifest.animals.map(a=>a.id).sort(),['american-pika','california-sea-lion']);
  const candidate:WorldAnimal={id:'sloth',name:'Sloth',regionIds:['rainforest'],evidence:wildlensEvidence('sloth')};
  const evidence=resolveCaptureEvidence(['sloth'],[candidate],createArchiveIndex())[0];
  assert.equal(evidence.archive?.confidence,'likely');
  assert.equal(evidence.relationship,'group');
  assert.deepEqual(resolveCaptureEvidence(['sloth','eagle-ray'],WILDLENS_CAPTURE_CATALOG,createArchiveIndex()),[]);
});
