import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import { framedAnimalIds, type CaptureTarget } from '../components/world/wildlensCapture';
import { REGIONS } from '../lib/world/model';
import { WILDLENS_CAPTURE_CATALOG as catalog } from '../lib/world/wildlens/captureRoster';

function setup() {
  const camera = new THREE.PerspectiveCamera(60, 1, .1, 10);
  const scene = new THREE.Scene();
  const targets: CaptureTarget[] = [];
  const geometry = new THREE.SphereGeometry(.14, 16, 12);
  function subject(animalId: string, x = 0, z = -4, instanceId = animalId) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    targets.push({ mesh, animalId, instanceId });
    return mesh;
  }
  const frame = { scene, camera, targets, catalog };
  return { camera, scene, targets, subject, frame, read: () => framedAnimalIds(frame, 'mountain') };
}

test('every installed species and region pair, proposals and unknown IDs fail closed', () => {
  const { frame, subject, targets } = setup();
  subject('unknown');
  for (const id of [...catalog.map(a => a.id), 'rainforest-frog', 'blue-yellow-macaw', 'unknown']) {
    targets[0].animalId = id;
    for (const region of REGIONS) {
      const allowed = catalog.find(a => a.id === id)?.regionIds.includes(region.id);
      assert.deepEqual(framedAnimalIds(frame, region.id), allowed ? [id] : [], id + '/' + region.id);
    }
  }
});

test('ties use instance ID, nearer subjects rank first and repeated species collapse', () => {
  const { subject, targets, read } = setup();
  const pika = subject('american-pika', -.6, -4, 'a');
  subject('snowshoe-hare', .6, -4, 'b');
  assert.deepEqual(read(), ['american-pika', 'snowshoe-hare']);
  targets.reverse();
  assert.deepEqual(read(), ['american-pika', 'snowshoe-hare']);
  pika.position.z = -6;
  subject('american-pika', 0, -7, 'c');
  assert.deepEqual(read(), ['snowshoe-hare', 'american-pika']);
});

test('moving camera, despawn, layers, invisible and overlapping geometry cannot leak a stale ID', () => {
  const { camera, scene, subject, read } = setup();
  const pika = subject('american-pika');
  const blocker = subject('sloth', 0, -2);
  assert.deepEqual(read(), []);
  blocker.removeFromParent();
  assert.deepEqual(read(), ['american-pika']);
  camera.rotation.y = Math.PI;
  assert.deepEqual(read(), []);
  camera.rotation.y = 0;
  pika.removeFromParent();
  assert.deepEqual(read(), []);
  scene.add(pika);
  pika.layers.set(1);
  assert.deepEqual(read(), []);
  pika.layers.set(0);
  pika.material.colorWrite = false;
  assert.deepEqual(read(), []);
  pika.material.colorWrite = true;
  pika.geometry.setDrawRange(0, 0);
  assert.deepEqual(read(), []);
  pika.geometry.setDrawRange(0, Infinity);
  assert.deepEqual(read(), ['american-pika']);
});

test('off-axis camera clip planes use forward depth, not radial distance', () => {
  const { camera, subject, read } = setup();
  camera.aspect = 2;
  camera.updateProjectionMatrix();
  const pika = subject('american-pika', 6, -9);
  assert.deepEqual(read(), ['american-pika']);
  pika.position.set(0, 0, -11);
  assert.deepEqual(read(), []);
  pika.position.z = -.04;
  assert.deepEqual(read(), []);
});

test('seed 0x51d checks 384 zoom, aspect, frustum edge and depth combinations', () => {
  const { camera, subject, read } = setup();
  const pika = subject('american-pika');
  let seed = 0x51d;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  for (let i = 0; i < 384; i++) {
    camera.aspect = [.46, 1, 1.6, 2][i % 4];
    camera.zoom = 1 + 3 * random();
    camera.updateProjectionMatrix();
    const x = (i % 2 ? -1 : 1) * [.919, .921, random() * 1.2][i % 3];
    const y = random() * 2 - 1, depth = 1 + random() * 6;
    const h = depth * Math.tan(Math.PI / 6) / camera.zoom;
    pika.position.set(x * h * camera.aspect, y * h, -depth);
    assert.deepEqual(read(), Math.max(Math.abs(x), Math.abs(y)) <= .92 ? ['american-pika'] : [], 'case ' + i);
  }
});

test('tiny subject needs zoom and a ray over the density budget remains inconclusive', () => {
  const { camera, subject, scene, read } = setup();
  const pika = subject('american-pika');
  pika.scale.setScalar(.15);
  assert.deepEqual(read(), []);
  camera.zoom = 4;
  camera.updateProjectionMatrix();
  assert.deepEqual(read(), ['american-pika']);
  const clutter = new THREE.InstancedMesh(pika.geometry, pika.material, 512);
  for (let i = 0; i < clutter.count; i++) clutter.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0,0,-4.15));
  scene.add(clutter);
  assert.deepEqual(read(), []);
  clutter.removeFromParent();
  assert.deepEqual(read(), ['american-pika']);
  clutter.dispose();
});
