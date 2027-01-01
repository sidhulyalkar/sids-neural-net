import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/src/Three.Core.js';
import { createFieldEncounters } from '../components/world/fieldEncounters';
import { fieldGeometry } from '../components/world/fieldModels';
import { framedAnimalIds } from '../components/world/wildlensCapture';
import { FIELD_ANIMALS, FIELD_SITES, fieldId } from '../lib/world/wildlens/fieldRoster';
import { closestFieldSite, fieldDeck, fieldSites, FIELD_WINDOW } from '../lib/world/wildlens/fieldSchedule';
import { WILDLENS_CAPTURE_CATALOG as catalog } from '../lib/world/wildlens/captureRoster';
import { wildAnimals, wildPhotoCount } from '../src/data/wildAnimals';
import { isWater, nearestRegion } from '../lib/world/model';
import { buildComparisonManifest } from '../lib/world/wildlens/buildComparisonManifest';

test('one evidence identity per archive entry, preserving shared photographs and confidence', () => {
  const manifest = buildComparisonManifest(catalog);
  assert.equal(new Set(catalog.map((a) => a.id)).size, catalog.length);
  assert.equal(wildPhotoCount(), 79);
  assert.equal(wildAnimals.length, 72);
  for (const a of wildAnimals) {
    const matches = catalog.filter((t) => t.evidence.kind === 'photo' && t.evidence.archiveId === a.id);
    assert.equal(matches.length, 1, a.id);
    const link = matches[0].evidence;
    assert.ok(link.kind === 'photo');
    assert.equal(link.confidence, a.confidence);
    if (a.confidence === 'group') assert.equal(link.relationship, 'group');
    assert.deepEqual(
      manifest.animals.find((t) => t.id === a.id)?.photos.map((p) => p.src),
      a.photos.map((p) => p.src),
    );
  }
});

for (const animal of FIELD_ANIMALS) {
  test('field geometry and controlled recognition / ' + animal.id, () => {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(47, 1.3, 0.05, 100);
    const material = new T.MeshStandardMaterial({ vertexColors: true });
    const geometry = fieldGeometry(animal),
      low = fieldGeometry(animal, true);
    const mesh = new T.Mesh(geometry, material);
    scene.add(mesh);
    const id = fieldId(animal),
      frame = { scene, camera, targets: [{ mesh, instanceId: id, animalId: id }], catalog };
    try {
      for (const g of [geometry, low]) {
        for (const key of ['position', 'normal', 'color'])
          assert.ok(g.getAttribute(key).array.every(Number.isFinite));
        assert.ok(g.getAttribute('position').count <= 3 * 18000, 'triangle ceiling');
        const rest = new T.Box3().setFromBufferAttribute(g.getAttribute('position') as T.BufferAttribute);
        assert.ok(g.boundingBox!.containsBox(rest));
        assert.ok(Math.abs(rest.min.y) < 1e-5);
        assert.ok(
          Math.abs(
            rest
              .getSize(new T.Vector3())
              .toArray()
              .reduce((a, b) => Math.max(a, b)) - animal.span,
          ) < 1e-4,
        );
      }
      assert.ok(low.attributes.position.count < geometry.attributes.position.count);
      const region = FIELD_SITES[animal.site][0];
      const center = geometry.boundingSphere!.center;
      const recognized = [
        [0.1, 0.35, 1],
        [1, 0.25, 0.1],
        [0, 1, 0.05],
        [-0.8, 0.55, 0.85],
        [0.83, 0.12, -0.73],
      ].some(([x, y, z]) => {
        camera.position
          .set(x, y, z)
          .normalize()
          .multiplyScalar(animal.span * 1.7)
          .add(center);
        camera.lookAt(center);
        return framedAnimalIds(frame, region).join() === id;
      });
      assert.ok(recognized, 'no controlled sight line');
      assert.deepEqual(framedAnimalIds(frame, 'cavern'), []);
      mesh.visible = false;
      assert.deepEqual(framedAnimalIds(frame, region), []);
    } finally {
      geometry.dispose();
      low.dispose();
      material.dispose();
    }
  });
}

test('all sites map to their authored medium and rotate deterministically without stale credit', () => {
  const scene = new T.Scene(),
    visitors = createFieldEncounters(scene),
    seen = new Set<string>();
  try {
    for (const site of fieldSites) {
      const [region, x, z] = FIELD_SITES[site],
        player = { x, z },
        dive = isWater(player);
      assert.equal(nearestRegion(player), region);
      assert.equal(closestFieldSite(player, dive), site, site);
      const deck = fieldDeck(site, 0x51d);
      assert.deepEqual(deck, fieldDeck(site, 0x51d));
      for (const [i, animal] of deck.entries()) {
        visitors.update(player, i ? 5 : 0, true, dive, false, true);
        const target = visitors.captureTargets[0];
        assert.equal(visitors.captureTargets.length, 1);
        assert.equal(target.animalId, fieldId(animal));
        assert.ok(target.mesh.visible);
        seen.add(target.animalId);
        visitors.update(player, FIELD_WINDOW * 2, true, dive, true, true);
        assert.equal(visitors.captureTargets[0], target);
        visitors.update(player, 25, true, dive, false, true);
        assert.equal(visitors.captureTargets.length, 0);
        assert.equal(target.mesh.visible, false);
      }
    }
    assert.equal(seen.size, FIELD_ANIMALS.length);
    assert.equal(scene.children.length, 1);
    assert.equal(closestFieldSite({ x: 35, z: -12 }, false), null, 'disc golf return');
    visitors.update({ x: 35, z: -12 }, 0, true, false, false, true);
    assert.equal(visitors.captureTargets.length, 0);
  } finally {
    visitors.dispose();
  }
  assert.equal(scene.children.length, 0);
});

test('seeded visit order varies while viewfinder LOD and motion preserve identity', () => {
  assert.notDeepEqual(fieldDeck('grove', 1), fieldDeck('grove', 2));
  const visitors = createFieldEncounters(new T.Scene());
  try {
    const [, x, z] = FIELD_SITES.basin;
    const player = { x: x + 8, z };
    visitors.update(player, 0, true, false, false, false);
    const target = visitors.captureTargets[0];
    const mesh = target.mesh as T.Mesh;
    const coarse = mesh.geometry;
    visitors.update(player, 1, true, false, true, false);
    assert.equal(visitors.captureTargets[0], target);
    assert.notEqual(mesh.geometry, coarse);
    assert.ok(mesh.morphTargetInfluences![0] > 0);
    visitors.update(player, 1, true, false, true, true);
    assert.equal(mesh.morphTargetInfluences![0], 0);
    visitors.update(player, 0, false, false, true, false);
    assert.equal(mesh.visible, false);
    assert.equal(visitors.captureTargets.length, 0);
  } finally {
    visitors.dispose();
  }
});
