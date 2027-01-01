import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/src/Three.Core.js';
import { createFieldEncounters, fieldPoint } from '../components/world/fieldEncounters';
import { framedAnimalIds } from '../components/world/wildlensCapture';
import { FIELD_SITES, fieldId } from '../lib/world/wildlens/fieldRoster';
import { fieldDeck, fieldSites, FIELD_WINDOW } from '../lib/world/wildlens/fieldSchedule';
import { WILDLENS_CAPTURE_CATALOG as catalog } from '../lib/world/wildlens/captureRoster';
import { isWater, nearestRegion, SEA_SURFACE, seaFloorHeight, terrainHeight } from '../lib/world/model';

test('site clocks survive culling, respect rarity and support visitors in their medium', () => {
  const visitors = createFieldEncounters(new T.Scene());
  const seen = new Set<string>();
  try {
    for (const site of fieldSites) {
      const [region, x, z] = FIELD_SITES[site];
      const dive = isWater({ x, z });
      const tick = (dt: number, enabled = true) => visitors.update({ x, z }, dt, enabled, dive, false, false);
      for (const a of fieldDeck(site, 0x51d)) {
        const p = fieldPoint(a);
        assert.equal(nearestRegion(p), region, a.id);
        assert.equal(isWater(p), dive);
        tick(0);
        tick(100, false);
        assert.equal(visitors.captureTargets.length, 0);
        const duration = a.rarity === 2 ? 19 : 25;
        tick(duration - 0.5);
        const { mesh, animalId } = visitors.captureTargets[0];
        assert.equal(animalId, fieldId(a));
        seen.add(animalId);
        const bounds = new T.Box3().setFromObject(mesh, true);
        if (a.family === 'sail') {
          assert.ok(bounds.min.y < SEA_SURFACE && bounds.max.y > SEA_SURFACE);
          assert.ok(SEA_SURFACE - bounds.min.y < 0.05);
        } else if (dive) {
          assert.ok(bounds.max.y < SEA_SURFACE, a.id);
          assert.ok(mesh.position.y >= seaFloorHeight(mesh.position.x, mesh.position.z), a.id);
        } else if (a.family !== 'butterfly') {
          assert.equal(mesh.position.y, terrainHeight(p.x, p.z));
        }
        tick(0.5);
        assert.equal(visitors.captureTargets.length, 0);
        tick(FIELD_WINDOW - duration);
      }
    }
    assert.equal(seen.size, 68);
  } finally {
    visitors.dispose();
  }
});

test('Fern Falls pool lip at walking eye height, 4x, controlled scene only', () => {
  const scene = new T.Scene();
  const visitors = createFieldEncounters(scene);
  const camera = new T.PerspectiveCamera(47, 860 / 660, 0.15, 360);
  camera.zoom = 4;
  camera.updateProjectionMatrix();
  const player = { x: -18.5, z: -22 };
  camera.position.set(player.x, terrainHeight(player.x, player.z) + 1.55, player.z);
  const ids = () =>
    framedAnimalIds({ scene, camera, targets: visitors.captureTargets, catalog }, nearestRegion(player));
  try {
    for (const [elapsed, id] of [
      [180, 'american-bullfrog'],
      [90, 'newt'],
    ] as const) {
      visitors.update(player, elapsed, true, false, false, true);
      visitors.update(player, 65, true, false, true, true);
      const { position } = visitors.captureTargets[0].mesh;
      const radius = Math.hypot(position.x + 20, position.z + 27);
      assert.ok(radius > 3.7 && radius < 3.9);
      camera.lookAt(position.x, position.y + 0.05, position.z);
      assert.deepEqual(ids(), ['field-' + id]);
      camera.lookAt(player.x, camera.position.y, player.z + 1);
      assert.deepEqual(ids(), []);
    }
  } finally {
    visitors.dispose();
  }
});
