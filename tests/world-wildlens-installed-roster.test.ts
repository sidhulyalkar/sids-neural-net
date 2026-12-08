import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three/src/Three.Core.js';
import { createAlpineWildlife } from '../components/world/worldAlpineWildlife';
import { createSouthCoastalEcology } from '../components/world/worldSouthCoastalEcology';
import { visibleCaptureObservations, type CaptureTarget } from '../components/world/wildlensVisibility';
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

/** Inspect real habitat-owned geometry in a controlled scene, not a full island playtest.
 * Limit the camera search to a handful of deterministic side/front views. No synthetic
 * replacement animal geometry, no forced observation, and no production scene changes.
 */
test('existing sea-lion instances have real visible geometry and respect occlusion and hidden ownership',()=>{
  const scene=new THREE.Scene(), parent=new THREE.Group();scene.add(parent);
  const ecology=createSouthCoastalEcology(parent);
  const camera=new THREE.PerspectiveCamera(47,1,.05,100);
  const blocker=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());
  blocker.visible=false;scene.add(blocker);
  function worldSphere(target:CaptureTarget){
    const mesh=target.mesh as THREE.InstancedMesh;
    mesh.geometry.computeBoundingSphere();
    const matrix=new THREE.Matrix4();mesh.getMatrixAt(target.index!,matrix);
    matrix.premultiply(mesh.matrixWorld);
    return mesh.geometry.boundingSphere!.clone().applyMatrix4(matrix);
  }
  function findView(target:CaptureTarget){
    const sphere=worldSphere(target);
    for(const direction of [new THREE.Vector3(1,.2,0),new THREE.Vector3(-1,.2,0),new THREE.Vector3(0,.2,1),new THREE.Vector3(0,.2,-1),new THREE.Vector3(.7,.5,.7),new THREE.Vector3(0,1,.2)]){
      camera.position.copy(sphere.center).addScaledVector(direction.normalize(),sphere.radius*4);
      camera.lookAt(sphere.center);camera.updateMatrixWorld(true);
      if(visibleCaptureObservations(scene,camera,[target]).some(o=>o.instanceId===target.instanceId))return sphere;
    }
    assert.fail('No controlled visible view for '+target.instanceId);
  }
  try{
    // Isolate the authored animal batch from dense habitat clutter; the separate
    // real-island qualification must still test water, terrain, kelp and navigation.
    const batch=ecology.captureTargets[0].mesh;
    parent.traverse(object=>{if(object instanceof THREE.Mesh)object.visible=object===batch;});
    for(const time of [0,2]){
      ecology.update(time,undefined,false);
      scene.updateMatrixWorld(true);
      for(const target of ecology.captureTargets){
        const sphere=findView(target);
        assert.ok(visibleCaptureObservations(scene,camera,ecology.captureTargets).some(o=>o.instanceId===target.instanceId));
        blocker.position.copy(camera.position).lerp(sphere.center,.5);
        blocker.scale.setScalar(sphere.radius*2);
        blocker.visible=true;
        assert.ok(!visibleCaptureObservations(scene,camera,ecology.captureTargets).some(o=>o.instanceId===target.instanceId));
        blocker.visible=false;
        parent.visible=false;
        assert.deepEqual(visibleCaptureObservations(scene,camera,ecology.captureTargets),[]);
        parent.visible=true;
        camera.lookAt(camera.position.clone().multiplyScalar(2).sub(sphere.center));
        assert.ok(!visibleCaptureObservations(scene,camera,ecology.captureTargets).some(o=>o.instanceId===target.instanceId));
      }
    }
    // A real harbor-seal mesh is visible in this diagnostic view. It is not an
    // installed target, so it cannot be mistaken for a registered sea lion.
    const seal=parent.getObjectByName('south-southeast-kelp-harbor-seal');
    assert.ok(seal instanceof THREE.InstancedMesh);
    batch.visible=false;seal.visible=true;scene.updateMatrixWorld(true);
    const diagnostic:CaptureTarget={animalId:'fixture-seal',instanceId:'fixture-seal',mesh:seal,index:0};
    findView(diagnostic);
    assert.ok(visibleCaptureObservations(scene,camera,[diagnostic]).length>0);
    assert.deepEqual(visibleCaptureObservations(scene,camera,ecology.captureTargets),[]);
  }finally{
    ecology.dispose();blocker.geometry.dispose();(blocker.material as THREE.Material).dispose();blocker.removeFromParent();
  }
});
