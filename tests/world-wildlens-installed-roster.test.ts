import { wildAnimals } from '../src/data/wildAnimals';
import { framedAnimalIds } from '../components/world/wildlensCapture';
import { createHabitats } from '../components/world/worldHabitats';
import { regionLanding, terrainHeight } from '../lib/world/model';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three/src/Three.Core.js';
import { createAlpineWildlife } from '../components/world/worldAlpineWildlife';
import { createSouthCoastalEcology } from '../components/world/worldSouthCoastalEcology';
import { createRayPassage } from '../components/world/worldRayPassage';
import { RAY_PASSAGE_CAST } from '../lib/world/rayPassage';
import { EAGLE_FEVER_COUNT, EAGLE_FEVER_COHORTS } from '../lib/world/rayFever';
import { visibleCaptureObservations, type CaptureTarget } from '../components/world/wildlensVisibility';
import { SOUTH_HABITATS } from '../lib/world/southCoastHabitats';
import { WILDLENS_CAPTURE_CATALOG, WILDLENS_CAPTURE_REGIONS } from '../lib/world/wildlens/captureRoster';
import { WILDLENS_INSTALLED_IDS, WILDLENS_RESIDENT_IDS } from '../src/data/wildlensInstalled';
import { ilandAnimals } from '../src/data/ilandAnimals';
import { buildComparisonManifest } from '../lib/world/wildlens/buildComparisonManifest';
import { createArchiveIndex } from '../lib/world/wildlens/archive';
import { resolveCaptureEvidence } from '../lib/world/wildlens/captureEvidence.mjs';

test('installed roster is unique, matches actual owner targets and excludes proposals',()=>{
  const scene=new THREE.Scene(), parent=new THREE.Group();scene.add(parent);
  const alpine=createAlpineWildlife(scene), south=createSouthCoastalEcology(parent), rays=createRayPassage(parent);
  const forest=createHabitats(scene,[]);
  try{
    const targets=[...forest.captureTargets,...alpine.captureTargets,...south.captureTargets,...rays.captureTargets];
    assert.deepEqual(WILDLENS_CAPTURE_CATALOG.map(a=>a.id),WILDLENS_INSTALLED_IDS);
    assert.deepEqual([...new Set(targets.map(t=>t.animalId))].sort(),[...WILDLENS_RESIDENT_IDS].sort());
    assert.equal(new Set(targets.map(t=>t.instanceId)).size,targets.length);
    assert.equal(WILDLENS_CAPTURE_REGIONS.length,9);
    assert.ok(ilandAnimals.find(a=>a.iland==='eagle-ray')?.wildlens);
    assert.ok(ilandAnimals.find(a=>a.iland==='sloth')?.wildlens);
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
  }finally{forest.dispose();rays.dispose();south.dispose();alpine.dispose();}
  assert.equal(parent.children.length,0);
});
test('shared manifest contains registered archive photos and preserves sloth confidence',()=>{
  const manifest=buildComparisonManifest(WILDLENS_CAPTURE_CATALOG);
  assert.deepEqual(manifest.animals.map(a=>a.id).sort(),wildAnimals.map(a=>a.id).sort());
  const evidence=resolveCaptureEvidence(['sloth'],WILDLENS_CAPTURE_CATALOG,createArchiveIndex())[0];
  assert.equal(evidence.archive?.confidence,'likely');
  assert.equal(evidence.relationship,'group');
  assert.deepEqual(resolveCaptureEvidence(['rainforest-frog','manta'],WILDLENS_CAPTURE_CATALOG,createArchiveIndex()),[]);
  assert.deepEqual(manifest.marine.map(m=>m.id),['eagle_ray']);
  const rayEvidence=resolveCaptureEvidence(['eagle-ray'],WILDLENS_CAPTURE_CATALOG,createArchiveIndex())[0];
  assert.equal(rayEvidence.marine?.id,'eagle_ray');
  assert.equal(rayEvidence.relationship,'group');
  assert.equal(rayEvidence.archive,null);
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

test('southern ray registration follows authored bodies and cohort slots, not tails or other rays',()=>{
  const scene=new THREE.Scene(), parent=new THREE.Group();scene.add(parent);
  const rays=createRayPassage(parent);
  try{
    const expected=[...RAY_PASSAGE_CAST.filter(s=>s.kind==='eagle').map(s=>s.id),
      ...Array.from({length:EAGLE_FEVER_COUNT},(_,i)=>'passage-fever-'+i)];
    assert.deepEqual(rays.captureTargets.map(t=>t.instanceId).sort(),expected.sort());
    const prior=rays.captureTargets.map(t=>({id:t.instanceId,mesh:t.mesh,index:t.index}));
    for(const target of rays.captureTargets){
      assert.equal(target.animalId,'eagle-ray');
      if(target.mesh instanceof THREE.InstancedMesh){
        assert.ok(target.index!==undefined&&target.index<target.mesh.count);
        const cohort=Number(target.mesh.name.split('-').at(-1));
        assert.equal(target.instanceId,'passage-fever-'+(target.index!*EAGLE_FEVER_COHORTS+cohort));
      }else{
        assert.ok(target.mesh.parent?.name.startsWith('passage-eagle-'));
        assert.equal(target.index,undefined);
      }
    }
    rays.update(2,false);
    assert.deepEqual(rays.captureTargets.map(t=>({id:t.instanceId,mesh:t.mesh,index:t.index})),prior);
    // Controlled real geometry, not island navigation or actual JPEG acceptance.
    const target=rays.captureTargets.find(t=>t.instanceId==='passage-fever-0')!;
    assert.ok(target.mesh instanceof THREE.InstancedMesh);
    parent.traverse(o=>{if(o instanceof THREE.Mesh)o.visible=o===target.mesh;});
    scene.updateMatrixWorld(true);
    const matrix=new THREE.Matrix4();target.mesh.getMatrixAt(target.index!,matrix);
    matrix.premultiply(target.mesh.matrixWorld);
    const center=target.mesh.geometry.boundingSphere!.center.clone().applyMatrix4(matrix);
    const camera=new THREE.PerspectiveCamera(47,1,.05,100);
    camera.position.copy(center).add(new THREE.Vector3(0,5,0.1));camera.lookAt(center);
    assert.ok(visibleCaptureObservations(scene,camera,[target]).some(o=>o.instanceId===target.instanceId));
    parent.visible=false;
    assert.deepEqual(visibleCaptureObservations(scene,camera,rays.captureTargets),[]);
    parent.visible=true;
    // Show only a real manta's geometry: no eagle-ray credit.
    parent.traverse(o=>{if(o instanceof THREE.Mesh)o.visible=o.parent?.name==='passage-manta';});
    assert.deepEqual(visibleCaptureObservations(scene,camera,rays.captureTargets),[]);
  }finally{rays.dispose();}
  assert.equal(parent.children.length,0);
});

test('rainforest arrival recognizes only visible subjects at zoom, never the neighboring macaw', () => {
  const scene = new THREE.Scene();
  const habitat = createHabitats(scene, []);
  const camera = new THREE.PerspectiveCamera(47, 1.3, .05, 200);
  camera.position.set(44, terrainHeight(44, 33) + 1.55, 33);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshBasicMaterial());
  wall.visible = false;
  scene.add(wall);
  const frame = { scene, camera, targets: habitat.captureTargets, catalog: WILDLENS_CAPTURE_CATALOG };
  const observe = () => framedAnimalIds(frame, 'rainforest');
  try {
    assert.deepEqual(habitat.captureTargets.map(t => t.animalId), ['sloth', 'scarlet-macaw']);
    for (const target of habitat.captureTargets) {
      target.mesh.geometry.computeBoundingSphere();
      const center = target.mesh.geometry.boundingSphere!.center;
      camera.lookAt(center);
      for (const zoom of [2, 4]) {
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
        assert.deepEqual(observe(), [target.animalId]);
        assert.deepEqual(framedAnimalIds(frame, 'mountain'), []);
        assert.deepEqual(framedAnimalIds(frame, 'south-shore'), []);
        wall.position.copy(camera.position).lerp(center, .5);
        wall.visible = true;
        assert.deepEqual(observe(), []);
        wall.visible = false;
        target.mesh.visible = false;
        assert.deepEqual(observe(), []);
        target.mesh.visible = true;
      }
    }
    camera.lookAt(51.35, terrainHeight(50, 37) + 9.7, 37.35);
    assert.deepEqual(observe(), []);
    camera.lookAt(44, 3, 20);
    assert.deepEqual(observe(), []);
  } finally {
    habitat.dispose();
    wall.geometry.dispose();
    wall.material.dispose();
  }
});

test('Granite ridge default 1x vista cannot award a distant canopy discovery', () => {
  const scene = new THREE.Scene();
  const habitat = createHabitats(scene, []);
  const alpine = createAlpineWildlife(scene);
  try {
    const camera = new THREE.PerspectiveCamera(47, 1280 / 800, .15, 360);
    const { x, z } = regionLanding('mountain');
    camera.position.set(x, terrainHeight(x, z) + 1.55, z);
    camera.lookAt(x, camera.position.y, z + 1);
    const targets = [...alpine.captureTargets, ...habitat.captureTargets];
    // The real macaw passes the geometric test across the valley. Keep the
    // fixture sensitive to the original failure, even with local targets present.
    assert.ok(visibleCaptureObservations(scene, camera, targets).some(o => o.animalId === 'scarlet-macaw'));
    const ids = framedAnimalIds({ scene, camera, targets, catalog: WILDLENS_CAPTURE_CATALOG }, 'mountain');
    assert.deepEqual(ids.filter(id => !['american-pika', 'snowshoe-hare'].includes(id)), []);
  } finally {
    alpine.dispose();
    habitat.dispose();
  }
});
