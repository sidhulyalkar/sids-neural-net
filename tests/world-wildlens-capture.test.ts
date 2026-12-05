import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import { visibleCaptureObservations, type CaptureTarget } from '../components/world/wildlensCapture';
import { createAlpineWildlife } from '../components/world/worldAlpineWildlife';
import { ALPINE_WILDLIFE } from '../lib/world/alpineWildlife';

function fixture() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(47, 1, .15, 100);
  camera.position.set(0, 0, 5); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
  const material = new THREE.MeshBasicMaterial();
  const geometry = new THREE.SphereGeometry(.4, 16, 12);
  const mesh = new THREE.InstancedMesh(geometry, material, 2);
  mesh.setMatrixAt(0, new THREE.Matrix4());
  mesh.setMatrixAt(1, new THREE.Matrix4().makeTranslation(12, 0, 0));
  mesh.computeBoundingSphere(); scene.add(mesh);
  const targets: CaptureTarget[] = [
    { animalId: 'american-pika', instanceId: 'pika-one', mesh, index: 0 },
    { animalId: 'american-pika', instanceId: 'pika-two', mesh, index: 1 },
  ];
  return { scene, camera, mesh, targets, material, geometry };
}
test('only a framed visible instance qualifies; hidden parent excludes it', () => {
  const f = fixture();
  assert.deepEqual(visibleCaptureObservations(f.scene, f.camera, f.targets), [{ animalId: 'american-pika', instanceId: 'pika-one' }]);
  const parent = new THREE.Group(); f.scene.add(parent); parent.add(f.mesh); parent.visible = false;
  assert.deepEqual(visibleCaptureObservations(f.scene, f.camera, f.targets), []);
  f.mesh.dispose(); f.material.dispose(); f.geometry.dispose();
});
test('foreground occlusion and wrong instance do not award discoveries', () => {
  const f = fixture();
  const blocker = new THREE.Mesh(new THREE.BoxGeometry(2,2,1), f.material);
  blocker.position.z = 2; f.scene.add(blocker);
  assert.deepEqual(visibleCaptureObservations(f.scene, f.camera, f.targets), []);
  blocker.visible = false;
  f.mesh.setMatrixAt(1, new THREE.Matrix4().makeTranslation(0,0,1));
  f.mesh.computeBoundingSphere();
  assert.deepEqual(visibleCaptureObservations(f.scene, f.camera, f.targets.slice(0,1)), []);
  blocker.geometry.dispose(); f.mesh.dispose(); f.material.dispose(); f.geometry.dispose();
});
test('alpine targets preserve authored unique identities without changing geometry counts', () => {
  const scene = new THREE.Scene(), wildlife = createAlpineWildlife(scene);
  assert.equal(wildlife.captureTargets.length, wildlife.count);
  assert.equal(new Set(wildlife.captureTargets.map(t => t.instanceId)).size, wildlife.count);
  assert.deepEqual(wildlife.captureTargets.map(t => t.instanceId).sort(), ALPINE_WILDLIFE.map(a => a.id).sort());
  assert.equal(scene.getObjectByName('alpine-wildlife')?.children.length, 3);
  wildlife.dispose();
});

test('dense scenery and more than 64 authored targets retain ranked visible discoveries', () => {
  const f = fixture();
  for (let i=0;i<2050;i++) {
    const distant = new THREE.Mesh(f.geometry, f.material);
    distant.position.set(500+i,0,0); f.scene.add(distant);
  }
  const offscreen = Array.from({length:80},(_,i):CaptureTarget => ({
    animalId:'american-pika',instanceId:`offscreen-${i}`,mesh:f.mesh,index:1,
  }));
  assert.deepEqual(visibleCaptureObservations(f.scene,f.camera,[...offscreen,f.targets[0]]),
    [{animalId:'american-pika',instanceId:'pika-one'}]);
  f.mesh.dispose(); f.material.dispose(); f.geometry.dispose();
});

test('compound individual can be identified by an unoccluded articulated part', () => {
  const f = fixture();
  const head = new THREE.Mesh(f.geometry,f.material); head.position.set(.9,0,0); f.scene.add(head);
  const blocker = new THREE.Mesh(new THREE.BoxGeometry(.95,.95,.2),f.material);
  blocker.position.z=2; f.scene.add(blocker);
  const target = {...f.targets[0],parts:[{mesh:head}]};
  assert.deepEqual(visibleCaptureObservations(f.scene,f.camera,[target]),
    [{animalId:'american-pika',instanceId:'pika-one'}]);
  head.visible=false;
  assert.deepEqual(visibleCaptureObservations(f.scene,f.camera,[target]),[]);
  blocker.geometry.dispose(); f.mesh.dispose(); f.material.dispose(); f.geometry.dispose();
});

test('invisible material groups do not occlude a visible animal', () => {
  const f=fixture();
  const materials=Array.from({length:6},(_,i)=>new THREE.MeshBasicMaterial({visible:i===0}));
  const blocker=new THREE.Mesh(new THREE.BoxGeometry(2,2,.3),materials);
  blocker.position.z=2;f.scene.add(blocker);
  assert.deepEqual(visibleCaptureObservations(f.scene,f.camera,f.targets.slice(0,1)),
    [{animalId:'american-pika',instanceId:'pika-one'}]);
  materials[4].visible=true;
  assert.deepEqual(visibleCaptureObservations(f.scene,f.camera,f.targets.slice(0,1)),[]);
  blocker.geometry.dispose();materials.forEach(m=>m.dispose());
  f.mesh.dispose();f.material.dispose();f.geometry.dispose();
});
