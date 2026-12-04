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
